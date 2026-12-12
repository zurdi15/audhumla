<script setup lang="ts">
import { computed, ref, useAttrs, type HTMLAttributes } from 'vue'

import { useAudhumlaMessages } from '../../i18n'
import AuInput from '../AuInput/AuInput.vue'

/**
 * A number field for amounts and measures. While you type it shows exactly what you type, and a
 * comma or a point both work as the decimal mark; on leaving it formats the value for the locale
 * with the digits you asked for and keeps it between `min` and `max`. The model is a number, or
 * `null` while the field is empty.
 */
const props = withDefaults(
	defineProps<{
		min?: number
		max?: number
		minFractionDigits?: number
		maxFractionDigits?: number
		/** An ISO 4217 code (`EUR`): shows the amount as money for the locale, with that currency's own digits unless you set them. */
		currency?: string
		/** BCP 47 tag; the library's language by default. */
		locale?: string
		/** Drawn before and after the number, such as `€` or ` kg`. */
		prefix?: string
		suffix?: string
		size?: 'sm' | 'md'
		invalid?: boolean
		class?: HTMLAttributes['class']
	}>(),
	{
		min: undefined,
		max: undefined,
		minFractionDigits: undefined,
		maxFractionDigits: undefined,
		currency: undefined,
		locale: undefined,
		prefix: '',
		suffix: '',
		size: 'md',
		invalid: false,
		class: undefined,
	},
)

defineOptions({ inheritAttrs: false })

const model = defineModel<number | null>({ default: null })

const attrs = useAttrs()
const messages = useAudhumlaMessages()
const typing = ref<string | null>(null)

const tag = computed(() => props.locale ?? messages.value.locale)
const money = computed(() =>
	props.currency
		? new Intl.NumberFormat(tag.value, {
			style: 'currency',
			currency: props.currency,
			minimumFractionDigits: props.minFractionDigits,
			maximumFractionDigits: props.maxFractionDigits,
		})
		: null,
)
const minDigits = computed(() => money.value?.resolvedOptions().minimumFractionDigits ?? props.minFractionDigits ?? 0)
const digits = computed(() => money.value?.resolvedOptions().maximumFractionDigits ?? Math.max(minDigits.value, props.maxFractionDigits ?? Math.max(minDigits.value, 3)))
/** What you edit: the bare number, never the currency symbol. */
const format = computed(
	() =>
		new Intl.NumberFormat(tag.value, {
			minimumFractionDigits: minDigits.value,
			maximumFractionDigits: digits.value,
			useGrouping: false,
		}),
)

const shown = computed(() => {
	if (typing.value !== null) return typing.value
	if (model.value === null) return ''
	return `${props.prefix}${(money.value ?? format.value).format(model.value)}${props.suffix}`
})

/** Both separators may show up ("1.234,5"): the last one is the decimal mark. */
function parse(text: string): number | null {
	const cleaned = text.replace(/[^\d.,-]/g, '')
	if (cleaned === '' || cleaned === '-') return null
	const mark = Math.max(cleaned.lastIndexOf(','), cleaned.lastIndexOf('.'))
	const normalised = mark < 0 ? cleaned : `${cleaned.slice(0, mark).replace(/[.,]/g, '')}.${cleaned.slice(mark + 1)}`
	const value = Number(normalised)
	return Number.isFinite(value) ? value : null
}

function clamp(value: number): number {
	const floor = props.min !== undefined ? Math.max(props.min, value) : value
	return props.max !== undefined ? Math.min(props.max, floor) : floor
}

function onInput(value: string | number | null) {
	typing.value = String(value ?? '')
	const parsed = parse(typing.value)
	model.value = parsed === null ? null : parsed
}

function onFocus() {
	typing.value = model.value === null ? '' : format.value.format(model.value)
}

function onBlur() {
	const parsed = parse(typing.value ?? '')
	typing.value = null
	model.value = parsed === null ? null : clamp(Number(parsed.toFixed(digits.value)))
}
</script>

<template>
	<AuInput
		v-bind="attrs"
		:model-value="shown"
		:size="size"
		:invalid="invalid"
		:class="props.class"
		inputmode="decimal"
		@update:model-value="onInput"
		@focus="onFocus"
		@blur="onBlur"
	/>
</template>
