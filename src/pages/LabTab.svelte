<script lang="ts">
  import HypothesisVote from "$lib/components/lab/HypothesisVote.svelte";
  import MetricGlossary from "$lib/components/lab/MetricGlossary.svelte";
  import ObservationPoints from "$lib/components/lab/ObservationPoints.svelte";
  import StepCapsules from "$lib/components/lab/StepCapsules.svelte";
</script>

<div class="space-y-4 px-6 py-4">
  <!-- 成员一负责区块：A1 步骤胶囊 / A2 假设投票与指标口径 -->
  <section class="space-y-3" aria-label="实验步骤、假设投票与指标口径">
    <StepCapsules />
    <!-- 待 A3/A4 合并后由控制条传入 hasRun 与当前输入对照说明；未传入时只显示投票入口 -->
    <HypothesisVote />
    <MetricGlossary />
  </section>

  <!-- 成员一负责区块：A6 观察要点栏（最终三栏布局待成员四/五接入另外两栏） -->
  <section aria-label="观察要点">
    <!-- 待 A4 合并后传入 steps={当前算法 Step[]}、frames={页框数}、algorithm={当前算法}；
         运行后观察要点会按访问序号自动生成 -->
    <ObservationPoints />
  </section>

  <!-- 以下区块不属于成员一，合并时由对应负责人接入：
       A3 案例与参数控制条（成员四）
       A4 三算法轨迹区（成员二）
       A5 算法切换与差异标注（成员三）
       A6 本步人工核对（成员四）、结论与边界（成员五） -->
</div>
