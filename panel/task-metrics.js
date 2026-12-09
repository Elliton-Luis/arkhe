/* Process metrics derived from each task's transitions and validation (.arkhe/schemas/metrics.md).
   Agents never write metrics: every number here comes from transition timestamps.
   Durations are wall-clock time between state changes, not effort. */

const WORKING_STATES = ["especificacao", "implementacao", "validacao"];
const CLOSED_STATES = ["concluido", "cancelado"];
const INDEPENDENT_REVIEWS = ["subagente", "sessão nova"];

function parseTimestampMs(timestamp) {
  if (!timestamp) return null;
  const ms = Date.parse(timestamp);
  return Number.isFinite(ms) ? ms : null;
}

/* Seconds spent in each state. The current state counts until nowMs unless it is closed. */
function secondsByState(task, nowMs) {
  const transitions = Array.isArray(task.transitions) ? task.transitions : [];
  const totals = {};
  transitions.forEach(function (transition, index) {
    const startMs = parseTimestampMs(transition.timestamp);
    const nextTransition = transitions[index + 1];
    const isLast = !nextTransition;
    if (startMs === null || (isLast && CLOSED_STATES.indexOf(transition.to) !== -1)) return;
    const endMs = isLast ? nowMs : parseTimestampMs(nextTransition.timestamp);
    if (endMs === null || endMs < startMs) return;
    totals[transition.to] = (totals[transition.to] || 0) + (endMs - startMs) / 1000;
  });
  return totals;
}

function countTransitions(task, from, to) {
  return (task.transitions || []).filter(function (transition) {
    return (from === null || transition.from === from) && (to === null || transition.to === to);
  }).length;
}

/* Lead time: first exit from backlog until the last entry into concluido; null while open. */
function leadTimeSeconds(task) {
  if (task.state !== "concluido") return null;
  const transitions = task.transitions || [];
  const start = transitions.find(function (transition) { return transition.to !== "backlog"; });
  const finish = transitions.slice().reverse().find(function (transition) { return transition.to === "concluido"; });
  const startMs = start && parseTimestampMs(start.timestamp);
  const finishMs = finish && parseTimestampMs(finish.timestamp);
  if (!startMs || !finishMs || finishMs < startMs) return null;
  return (finishMs - startMs) / 1000;
}

function deriveTaskMetrics(task, nowMs) {
  const stateSeconds = secondsByState(task, nowMs);
  const reviewCycles = countTransitions(task, "validacao", "implementacao");
  const wentThroughValidation = (task.transitions || []).some(function (transition) {
    return transition.to === "validacao" || transition.from === "validacao";
  });
  return {
    stateSeconds: stateSeconds,
    workingSeconds: WORKING_STATES.reduce(function (sum, state) { return sum + (stateSeconds[state] || 0); }, 0),
    blockedSeconds: stateSeconds.bloqueado || 0,
    leadTimeSeconds: leadTimeSeconds(task),
    reviewCycles: reviewCycles,
    reopenedCount: countTransitions(task, "concluido", null),
    blockedCount: countTransitions(task, null, "bloqueado"),
    approvedFirstReview: task.state === "concluido" && wentThroughValidation ? reviewCycles === 0 : null
  };
}

/* Tests come from validation; old tasks may still carry them in the legacy "metrics" block. */
function readTestCounts(task) {
  const validation = task.validation || {};
  const legacy = task.metrics || {};
  return {
    passed: Number(validation.tests_passed != null ? validation.tests_passed : legacy.tests_passed) || 0,
    total: Number(validation.tests_total != null ? validation.tests_total : legacy.tests_total) || 0
  };
}

/* A snapshot may freeze "now" (the demo does); otherwise open tasks count until the real clock. */
function metricsNowMs(snapshot) {
  const frozenMs = parseTimestampMs(snapshot && snapshot.metrics_now);
  return frozenMs === null ? Date.now() : frozenMs;
}

function computeMetricsFromTasks(tasks, nowMs) {
  const now = typeof nowMs === "number" ? nowMs : Date.now();
  const list = Array.isArray(tasks) ? tasks : [];
  const byState = { backlog: 0, especificacao: 0, pronto: 0, implementacao: 0, validacao: 0, concluido: 0, bloqueado: 0, cancelado: 0 };
  const totals = {
    total: list.length, byState: byState,
    stageSeconds: { especificacao: 0, implementacao: 0, validacao: 0 },
    workingSeconds: 0, blockedSeconds: 0, blockedCount: 0,
    leadTimeSecondsSum: 0, leadTimeCount: 0,
    reviewCycles: 0, firstReviewApproved: 0, firstReviewEvaluated: 0, reopened: 0,
    testsPassed: 0, testsTotal: 0, independentReviews: 0, reviewRecorded: 0
  };
  list.forEach(function (task) {
    const state = task.state || "backlog";
    if (Object.prototype.hasOwnProperty.call(byState, state)) byState[state]++;
    const derived = deriveTaskMetrics(task, now);
    WORKING_STATES.forEach(function (stage) { totals.stageSeconds[stage] += derived.stateSeconds[stage] || 0; });
    totals.workingSeconds += derived.workingSeconds;
    totals.blockedSeconds += derived.blockedSeconds;
    totals.blockedCount += derived.blockedCount;
    if (derived.leadTimeSeconds !== null) { totals.leadTimeSecondsSum += derived.leadTimeSeconds; totals.leadTimeCount++; }
    totals.reviewCycles += derived.reviewCycles;
    totals.reopened += derived.reopenedCount;
    if (derived.approvedFirstReview !== null) {
      totals.firstReviewEvaluated++;
      if (derived.approvedFirstReview) totals.firstReviewApproved++;
    }
    const tests = readTestCounts(task);
    totals.testsPassed += tests.passed;
    totals.testsTotal += tests.total;
    const review = task.validation && task.validation.review;
    if (review) {
      totals.reviewRecorded++;
      if (INDEPENDENT_REVIEWS.indexOf(review) !== -1) totals.independentReviews++;
    }
  });
  totals.averageLeadTimeSeconds = totals.leadTimeCount ? totals.leadTimeSecondsSum / totals.leadTimeCount : null;
  return totals;
}
