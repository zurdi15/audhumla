import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { ref } from 'vue'

import { AuAnimatedNumber, AuDateField, AuDateRangeField, AuOtpInput, AuProgress, AuSegmentedProgress, AuStepper, AuTimeField } from '../components'

const meta = {
	title: 'Components/Inputs',
} satisfies Meta

export default meta

type Story = StoryObj

const page = 'grid max-w-sm gap-6 p-8'

/** Hold a button to repeat; with `editable`, tap the figure to type any number, comma or point. */
export const Stepper: Story = {
	render: () => ({
		components: { AuStepper },
		setup: () => ({ weight: ref(82.5), rest: ref(90) }),
		template: `<div class="${page}">
			<AuStepper v-model="weight" label="Weight" :step="2.5" :max="400" suffix="kg" editable />
			<AuStepper v-model="rest" label="Rest" :step="15" :min="15" :max="600" size="compact" :display="Math.floor(rest / 60) + ':' + String(rest % 60).padStart(2, '0')" />
		</div>`,
	}),
}

/** Paste 123456, or type it; 000000 is wrong and starts over. */
export const OtpInput: Story = {
	render: () => ({
		components: { AuOtpInput },
		setup: () => {
			const code = ref('')
			const invalid = ref(false)
			const check = (value: string) => {
				invalid.value = value === '000000'
				if (invalid.value) code.value = ''
			}
			return { code, invalid, check }
		},
		template: `<div class="${page}"><AuOtpInput v-model="code" label="One-time password" :invalid="invalid" @complete="check" /></div>`,
	}),
}

export const AnimatedNumber: Story = {
	render: () => ({
		components: { AuAnimatedNumber, AuStepper },
		setup: () => ({ total: ref(1250) }),
		template: `<div class="${page}"><p class="text-4xl font-semibold"><AuAnimatedNumber :value="total" :decimals="0" /> kcal</p><AuStepper v-model="total" label="Total" :step="250" :max="5000" /></div>`,
	}),
}

export const DateAndTime: Story = {
	render: () => ({
		components: { AuDateField, AuTimeField },
		setup: () => ({ day: ref<string | null>('2026-12-11'), time: ref<string | null>(null) }),
		template: `<div class="${page}"><AuDateField v-model="day" label="Date" clearable /><AuTimeField v-model="time" label="Time" min="08:30" clearable /></div>`,
	}),
}

/** Two clicks, earlier first. `context` shades the days of the trip around the selection. */
export const DateRange: Story = {
	render: () => ({
		components: { AuDateRangeField },
		setup: () => ({ start: ref<string | null>(null), end: ref<string | null>(null) }),
		template: `<div class="${page}"><AuDateRangeField v-model:start="start" v-model:end="end" label="Dates" clearable :context="{ start: '2026-12-10', end: '2026-12-24' }" /></div>`,
	}),
}

export const ProgressSteps: Story = {
	render: () => ({
		components: { AuProgress, AuSegmentedProgress },
		setup: () => ({
			current: ref(1),
			segments: [
				{ done: 3, total: 3, label: 'Squat' },
				{ done: 1, total: 4, label: 'Bench' },
				{ done: 0, total: 3, label: 'Row' },
			],
		}),
		template: `<div class="${page}">
			<AuSegmentedProgress v-model:current="current" :segments="segments" label="Workout" @select="current = $event" />
			<AuProgress :value="55" thresholds label="Budget" /><AuProgress :value="85" thresholds label="Budget" /><AuProgress :value="110" thresholds label="Budget" />
		</div>`,
	}),
}
