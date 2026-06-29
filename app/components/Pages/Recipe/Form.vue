<script setup lang="ts">
	import type { TRecipe, TRecipeInput, TRecipeIngredient, TRecipeLang } from '#shared/types'
	import type { TResponse as TUploadResponse } from '#shared/types/api/upload.post'


	// TRANSLATE
	const translate = {
		en: {
			AddOneIngredient: 'Add at least one ingredient',
			AddOneStep: 'Add at least one step'
		},
		ru: {
			AddOneIngredient: 'Добавьте хотя бы один ингредиент',
			AddOneStep: 'Добавьте хотя бы один шаг'
		}
	}


	// TYPES
	interface TProps {
		id?: string
	}

	interface TForm {
		title: string
		description: string
		servings: number
		cook_time: number
	}


	const props = withDefaults(defineProps<TProps>(), {
		id: ''
	})


	// USE
	const { t, lang } = useAnI18n(translate)
	const toast = useToast()


	// DATA
	const form = useAnForm<TForm>({
		title: { default: '', rules: [{ required: true, message: t('Required') }] },
		description: { default: '' },
		servings: { default: 0 },
		cook_time: { default: 0 }
	})

	const ingredients = ref<TRecipeIngredient[]>([{ name: '', weight: '' }])
	const steps = ref<string[]>([''])
	const photos = ref<string[]>([])

	// new recipes are authored in the current UI language; on edit we keep the recipe's own language
	const recipeLang = ref<TRecipeLang>(lang.value === 'en' ? 'en' : 'ru')

	const loading = ref(false)
	const uploading = ref(false)
	const serverError = ref('')
	const ingredientsError = ref('')
	const stepsError = ref('')


	// METHODS
	const addIngredient = () => ingredients.value.push({ name: '', weight: '' })

	const removeIngredient = (index: number) => ingredients.value.splice(index, 1)

	const addStep = () => steps.value.push('')

	const removeStep = (index: number) => steps.value.splice(index, 1)

	const removePhoto = (index: number) => photos.value.splice(index, 1)

	const onPhotos = async (e: Event) => {
		const files = (e.target as HTMLInputElement).files
		if (!files?.length) return

		uploading.value = true

		try {
			for (const file of Array.from(files)) {
				const body = new FormData()
				body.append('file', file)
				const res = await api<TUploadResponse>('/api/upload', { method: 'POST', body })
				photos.value.push(res.url)
			}
		} finally {
			uploading.value = false
			;(e.target as HTMLInputElement).value = ''
		}
	}

	const buildPayload = (): Partial<TRecipeInput> => ({
		lang: recipeLang.value,
		title: form.state.title,
		description: form.state.description,
		servings: form.state.servings,
		cook_time: form.state.cook_time,
		ingredients: ingredients.value
			.map(i => ({ name: i.name.trim(), weight: i.weight.trim() }))
			.filter(i => i.name),
		steps: steps.value.map(s => s.trim()).filter(Boolean),
		photos: photos.value
	})

	const submit = async () => {
		const valid = await form.validator.check()

		ingredientsError.value = ingredients.value.some(i => i.name.trim()) ? '' : t('AddOneIngredient')
		stepsError.value = steps.value.some(s => s.trim()) ? '' : t('AddOneStep')

		if (!valid.pass || ingredientsError.value || stepsError.value) return

		loading.value = true
		serverError.value = ''

		try {
			const payload = buildPayload()

			const recipe = isEdit.value
				? await api<TRecipe>(`/api/recipes/${props.id}`, { method: 'PUT', body: payload })
				: await api<TRecipe>('/api/recipes', { method: 'POST', body: payload })

			toast.success(isEdit.value ? t('RecipeUpdated') : t('RecipePublished'))
			await navigateTo(isEdit.value ? `/recipe/${recipe.id}` : '/cabinet?tab=mine')
		} catch (e) {
			serverError.value = t(getErrorKey(e) || 'SomethingWrong')
		} finally {
			loading.value = false
		}
	}


	// COMPUTED
	const isEdit = computed(() => !!props.id)

	const cancelTo = computed(() => isEdit.value ? `/recipe/${props.id}` : '/cabinet?tab=mine')


	// INIT
	if (isEdit.value) {
		const recipe = await api<TRecipe>(`/api/recipes/${props.id}`)
		recipeLang.value = recipe.lang
		const c = recipeContent(recipe, recipe.lang)
		form.merge({
			title: c.title,
			description: c.description,
			servings: recipe.servings,
			cook_time: recipe.cook_time
		})
		ingredients.value = c.ingredients.length
			? c.ingredients.map(i => ({ ...i }))
			: [{ name: '', weight: '' }]
		steps.value = c.steps.length ? [...c.steps] : ['']
		photos.value = [...recipe.photos]
	}


	// WATCHES
	watch(ingredients, () => {
		if (ingredientsError.value && ingredients.value.some(i => i.name.trim())) ingredientsError.value = ''
	}, { deep: true })

	watch(steps, () => {
		if (stepsError.value && steps.value.some(s => s.trim())) stepsError.value = ''
	}, { deep: true })
</script>

<template>
	<section class="form -section">
		<div class="form__inner -container">
			<h1 class="form__title">{{ isEdit ? t('EditRecipe') : t('NewRecipe') }}</h1>

			<form class="form__body" @submit.prevent="submit">
				<UIInput
					v-model="form.state.title"
					:label="t('Title')"
					:error="form.validator.errors?.title"
					required
				/>

				<UITextarea
					v-model="form.state.description"
					:label="t('Description')"
					:rows="3"
				/>

				<div class="form__row">
					<UIInput v-model="form.state.servings" :label="t('Servings')" type="number" :min="0" />
					<UIInput v-model="form.state.cook_time" :label="t('CookTime')" type="number" :min="0" />
				</div>

				<div class="form__section">
					<span class="form__label">{{ t('Ingredients') }}</span>

					<div v-for="(item, index) in ingredients" :key="`ing${index}`" class="form__list__row">
						<UIInput
							:modelValue="item.name"
							@update:modelValue="item.name = $event as string"
						/>
						<UIInput
							:modelValue="item.weight"
							class="form__weight"
							@update:modelValue="item.weight = $event as string"
						/>
						<button type="button" class="form__remove" @click="removeIngredient(index)">
							<Icon name="heroicons:x-mark" />
						</button>
					</div>

					<UIButton type="button" variant="ghost" @click="addIngredient">
						<Icon name="heroicons:plus" />
						{{ t('AddIngredient') }}
					</UIButton>

					<p v-if="ingredientsError" class="form__error">{{ ingredientsError }}</p>
				</div>

				<div class="form__section">
					<span class="form__label">{{ t('Process') }}</span>

					<div v-for="(step, index) in steps" :key="`step${index}`" class="form__list__row">
						<span class="form__step__num">{{ index + 1 }}</span>
						<UITextarea :modelValue="step" :rows="2" @update:modelValue="steps[index] = $event" />
						<button type="button" class="form__remove" @click="removeStep(index)">
							<Icon name="heroicons:x-mark" />
						</button>
					</div>

					<UIButton type="button" variant="ghost" @click="addStep">
						<Icon name="heroicons:plus" />
						{{ t('AddStep') }}
					</UIButton>

					<p v-if="stepsError" class="form__error">{{ stepsError }}</p>
				</div>

				<div class="form__section">
					<span class="form__label">{{ t('Photos') }}</span>

					<div v-if="photos.length" class="form__photos">
						<div v-for="(photo, index) in photos" :key="`photo${index}`" class="form__photo">
							<NuxtImg :src="photo" :alt="`photo ${index + 1}`" class="form__photo__img" />
							<button type="button" class="form__photo__remove" @click="removePhoto(index)">
								<Icon name="heroicons:x-mark" />
							</button>
						</div>
					</div>

					<label class="form__upload" :class="{ '-loading': uploading }">
						<Icon name="heroicons:arrow-up-tray" />
						<span>{{ t('Photos') }}</span>
						<input
							type="file"
							accept="image/*"
							multiple
							class="form__upload__input"
							@change="onPhotos"
						/>
					</label>
				</div>

				<p v-if="serverError" class="form__error">{{ serverError }}</p>

				<div class="form__actions">
					<UIButton variant="white" :to="cancelTo">{{ t('Cancel') }}</UIButton>
					<UIButton type="submit" variant="orange" :loading="loading">
						{{ isEdit ? t('Save') : t('Publish') }}
					</UIButton>
				</div>
			</form>
		</div>
	</section>
</template>

<style scoped>
	.form__inner {
		max-width: 720px;
	}

	.form__title {
		margin-bottom: 28px;
	}

	.form__body {
		display: flex;
		flex-direction: column;
		gap: 24px;
	}

	.form__row {
		display: grid;
		grid-template-columns: 1fr 1fr;
		gap: 16px;
	}

	.form__section {
		display: flex;
		flex-direction: column;
		gap: 12px;
	}

	.form__label {
		font-size: 13px;
		font-weight: 600;
		letter-spacing: 0.04em;
		text-transform: uppercase;
		color: var(--Color-TextLight);
	}

	.form__list__row {
		display: flex;
		align-items: flex-start;
		gap: 10px;
	}

	.form__weight {
		flex: 0 0 140px;

		@media (width < 768px) {
			flex-basis: 96px;
		}
	}

	.form__step__num {
		display: flex;
		align-items: center;
		justify-content: center;
		flex-shrink: 0;
		width: 36px;
		height: 44px;
		font-weight: 700;
		color: var(--Color-OrangeDark);
	}

	.form__remove {
		display: flex;
		align-items: center;
		justify-content: center;
		flex-shrink: 0;
		width: 44px;
		height: 44px;
		border-radius: var(--Radius-Md);
		color: var(--Color-TextLight);
		font-size: 18px;
		cursor: pointer;

		&:hover {
			background: var(--Color-CreamDark);
			color: var(--Color-Error);
		}
	}

	.form__photos {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(120px, 1fr));
		gap: 12px;
	}

	.form__photo {
		position: relative;
		aspect-ratio: 1;
	}

	.form__photo__img {
		width: 100%;
		height: 100%;
		object-fit: cover;
		border-radius: var(--Radius-Md);
	}

	.form__photo__remove {
		position: absolute;
		top: 6px;
		right: 6px;
		display: flex;
		align-items: center;
		justify-content: center;
		width: 26px;
		height: 26px;
		border-radius: 50%;
		background: rgba(58, 46, 37, 0.6);
		color: var(--Color-White);
		font-size: 14px;
		cursor: pointer;

		&:hover {
			background: var(--Color-Error);
		}
	}

	.form__upload {
		display: inline-flex;
		align-items: center;
		gap: 8px;
		align-self: flex-start;
		padding: 12px 24px;
		border: 1px dashed var(--Color-OrangeLight);
		border-radius: var(--Radius-Pill);
		color: var(--Color-OrangeDark);
		font-size: 15px;
		font-weight: 600;
		cursor: pointer;
		transition: background var(--Transition-Base);

		&:hover {
			background: var(--Color-PeachLight);
		}

		&.-loading {
			opacity: 0.6;
			pointer-events: none;
		}
	}

	.form__upload__input {
		display: none;
	}

	.form__error {
		font-size: 14px;
		color: var(--Color-Error);
	}

	.form__actions {
		display: flex;
		justify-content: flex-end;
		gap: 12px;
	}
</style>