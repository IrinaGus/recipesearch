<script setup lang="ts">
	// TYPES
	interface TProps {
		modelValue?: string | number
		label?: string
		placeholder?: string
		type?: string
		min?: number | string
		error?: string
		required?: boolean
		autocomplete?: string
	}


	const emit = defineEmits(['update:modelValue'])


	const props = withDefaults(defineProps<TProps>(), {
		modelValue: '',
		label: '',
		placeholder: '',
		type: 'text',
		error: '',
		required: false,
		autocomplete: 'off'
	})


	// METHODS
	const onInput = (e: Event) => {
		const target = e.target as HTMLInputElement

		if (props.type === 'number') {
			let value = Number(target.value)
			if (Number.isNaN(value)) value = 0
			if (props.min !== undefined && value < Number(props.min)) value = Number(props.min)
			emit('update:modelValue', value)
			return
		}

		emit('update:modelValue', target.value)
	}
</script>

<template>
	<label class="input" :class="{ '-error': props.error }">
		<span v-if="props.label" class="input__label">
			{{ props.label }}
			<span v-if="props.required" class="input__required">*</span>
		</span>

		<input
			class="input__field"
			:type="props.type"
			:min="props.min"
			:value="props.modelValue"
			:placeholder="props.placeholder"
			:autocomplete="props.autocomplete"
			@input="onInput"
		/>

		<span v-if="props.error" class="input__error">{{ props.error }}</span>
	</label>
</template>

<style scoped>
	.input {
		display: flex;
		flex-direction: column;
		gap: 6px;
		width: 100%;

		&.-error .input__field {
			border-color: var(--Color-Error);
		}
	}

	.input__label {
		font-size: 13px;
		font-weight: 500;
		color: var(--Color-TextLight);
		letter-spacing: 0.04em;
	}

	.input__required {
		color: var(--Color-Error);
	}

	.input__field {
		width: 100%;
		padding: 12px 16px;
		background: var(--Color-White);
		border: 1px solid var(--Color-Border);
		border-radius: var(--Radius-Md);
		font-size: 15px;
		color: var(--Color-Text);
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

	.input__error {
		font-size: 12px;
		color: var(--Color-Error);
	}
</style>
