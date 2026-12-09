<script setup>
import { computed } from 'vue';

const props = defineProps({
	rows: Array,
	columns: { type: Array, default: () => [] },
	widths: Array,
});

const hasDetail = computed(() => props.rows?.some(row => row.detail !== undefined));
</script>

<template>
	<table class="sbfui-preview-table">
		<template v-if="rows">
			<colgroup v-if="widths">
				<col v-for="(width, index) in widths" :key="index" :style="{ width }" />
			</colgroup>
			<thead v-if="columns.some(column => column.label)">
				<tr>
					<td v-if="hasDetail" />
					<td />
					<th v-for="(column, index) in columns" :key="index" scope="col" class="sbfui-pt-min_label">
						{{ column.label }}
					</th>
				</tr>
			</thead>
			<tbody>
				<tr v-for="row in rows" :key="row.key ?? row.label">
					<td v-if="hasDetail" class="sbfui-pt-label">{{ row.detail }}</td>
					<th scope="row" class="sbfui-pt-min_label sbfui-pt-left">
						{{ row.label }}<template v-if="row.labelSuffix"><br>{{ row.labelSuffix }}</template>
					</th>
					<td v-for="(column, index) in (columns.length ? columns : [null])" :key="index" v-bind="column?.cellAttrs">
						<slot :row="row" :column="column" :index="index" />
					</td>
				</tr>
			</tbody>
		</template>
		<slot v-else />
	</table>
</template>
