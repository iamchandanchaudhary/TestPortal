const TestResult = require("../models/TestResult");

function hasQuestionDetails(answer) {
  return Boolean(answer?.questionText)
    && Array.isArray(answer.options)
    && Number.isInteger(answer.correctAnswer)
    && answer.correctAnswer >= 0
    && answer.correctAnswer < answer.options.length;
}

function canUseQuizQuestions(attempt, test) {
  return Boolean(test?.updatedAt && attempt.createdAt)
    && test.updatedAt < attempt.createdAt
    && test.questions?.length === attempt.totalQuestions
    && (attempt.answers ?? []).every((answer) => (
      answer.userAnswer == null
      || typeof answer.isCorrect !== "boolean"
      || answer.isCorrect === (answer.userAnswer === test.questions[answer.questionIndex]?.correctAnswer)
    ));
}

function getAttemptQuestions(attempt, test) {
  const answersByIndex = new Map((attempt.answers ?? []).map((answer) => [answer.questionIndex, answer]));
  return Array.from({ length: attempt.totalQuestions }, (_, questionIndex) => {
    const answer = answersByIndex.get(questionIndex);
    const question = test?.questions?.[questionIndex];

    return {
      ...answer,
      questionIndex,
      questionText: answer?.questionText ?? question?.questionText,
      options: answer?.options?.length ? answer.options : question?.options,
      correctAnswer: answer?.correctAnswer ?? question?.correctAnswer,
    };
  });
}

async function preserveAttemptQuestions(test) {
  if (!test.updatedAt) return;

  const attempts = TestResult.find({
    test: test._id,
    createdAt: { $gt: test.updatedAt },
    totalQuestions: test.questions.length,
  }).select("answers createdAt totalQuestions").lean().cursor();

  await attempts.eachAsync(async (batch) => {
    const updates = [];
    for (const attempt of batch) {
      if (getAttemptQuestions(attempt).every(hasQuestionDetails)) continue;
      if (!canUseQuizQuestions(attempt, test)) continue;

      const answers = getAttemptQuestions(attempt, test);
      if (answers.every(hasQuestionDetails)) {
        updates.push({
          updateOne: {
            filter: { _id: attempt._id },
            update: { $set: { answers } },
            timestamps: false,
          },
        });
      }
    }
    if (updates.length) await TestResult.bulkWrite(updates);
  }, { batchSize: 100 });
}

module.exports = { canUseQuizQuestions, getAttemptQuestions, hasQuestionDetails, preserveAttemptQuestions };
