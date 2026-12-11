<script lang="ts">
  import ExperimentSteps from "./ExperimentSteps.svelte";
  import MetricGlossary from "./MetricGlossary.svelte";
  import ObservationPoints from "./ObservationPoints.svelte";
  import AlgorithmOverview from "./AlgorithmOverview.svelte";
</script>

<div class={["flex", "flex-col"]}>
  <ExperimentSteps />
  <MetricGlossary />
  <AlgorithmOverview />
  <ObservationPoints />
</div>
