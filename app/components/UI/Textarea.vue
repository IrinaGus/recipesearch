<script setup lang="ts">
	// TYPES
	interface TProps {
		modelValue?: string
		label?: string
		placeholder?: string
		error?: string
		required?: boolean
		rows?: number
	}


	const emit = defineEmits(['update:modelValue'])


	const props = withDefaults(defineProps<TProps>(), {
		modelValue: '',
		label: '',
		placeholder: '',
		error: '',
		required: false,
		rows: 4
	})


	// METHODS
	const onInput = (e: Event) => {
		emit('update:modelValue', (e.target as HTMLTextAreaElement).value)
	}
</script>

<template>
	<label class="textarea" :class="{ '-error': props.error }">
		<span v-if="props.label" class="textarea__label">
			{{ props.label }}
			<span v-if="props.required" class="textarea__required">*</span>
		</span>

		<textarea
			class="textarea__field"
			:value="props.modelValue"
			:placeholder="props.placeholder"
			:rows="props.rows"
			@input="onInput"
		/>

		<span v-if="props.error" class="textarea__error">{{ props.error }}</span>
	</label>
</template>

<style scoped>
	.textarea {
		display: flex;
		flex-direction: column;
		gap: 6px;
		width: 100%;

		&.-error .textarea__field {
			border-color: var(--Color-Error);
		}
	}

	.textarea__label {
		font-size: 13px;
		font-weight: 500;
		color: var(--Color-TextLight);
		letter-spacing: 0.04em;
	}

	.textarea__required {
		color: var(--Color-Error);
	}

	.textarea__field {
		width: 100%;
		padding: 12px 16px;
		background: var(--Color-White);
		border: 1px solid var(--Color-Border);
		border-radius: var(--Radius-Md);
		font-size: 15px;
		line-height: 1.6;
		color: var(--Color-Text);
		resize: vertical;
		transition: border-color var(--Transition-Base), box-shadow var(--Transition-Base);
		outline: 0;

		&:hover {
			border-color: var(--Color-PeachLight);
		}

		&:focus {
			border-color: var(--Color-Orange);
			box-shadow: 0 0 0 3px var(--Color-PeachLight);
		}

		&::placeholder {
			color: var(--Color-TextLight);
			opacity: 0.6;
		}
	}

	.textarea__error {
		font-size: 12px;
		color: var(--Color-Error);
	}
</style>
