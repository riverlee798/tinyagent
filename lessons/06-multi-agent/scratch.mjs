/** Lesson 06: coordinator + worker */

function worker(task) {
  return `Worker: decomposed "${task}" → steps [research, compute]; metric = 84%`;
}
function coordinator(task, workerOut) {
  return `Coordinator final: For "${task}", ${workerOut.replace("Worker: ", "")}`;
}

const task = "Summarize quarterly metrics";
const w = worker(task);
const c = coordinator(task, w);
console.log(w);
console.log(c);
console.log("\nPattern matches core/src/patterns/multi.ts runCoordinatorWorker");
