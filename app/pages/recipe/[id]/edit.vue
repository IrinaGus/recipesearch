<script setup lang="ts">
	// USE
	const route = useRoute()


	definePageMeta({ middleware: ['client'] })
</script>

<template>
	<PagesRecipeForm :id="route.params.id as string" />
</template>
