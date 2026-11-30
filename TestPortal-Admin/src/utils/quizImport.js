const text = (value) => typeof value === "string" ? value.trim() : "";
const optionText = (option) => text(typeof option === "string" ? option : option?.text ?? option?.value);

const positiveInteger = (value) => {
  const number = typeof value === "string" && /^\d+$/.test(value.trim()) ? Number(value) : value;
  return Number.isSafeInteger(number) && number > 0 ? number : null;
};

const normalizeQuestion = (question) => {
  const triviaOptions = Array.isArray(question?.incorrect_answers)
    ? [...question.incorrect_answers, question.correct_answer]
    : [];
  const optionList = question?.options ?? question?.choices ?? question?.answers ?? triviaOptions;
  const sourceOptions = Array.isArray(optionList) ? optionList : [];
  const options = Array.from({ length: 4 }, (_, index) => optionText(sourceOptions[index]));

  const explicitIndex = question?.correctAnswerIndex;
  const answer = question?.correctAnswer ?? question?.answer ?? question?.correct_answer;
  let answerIndex = answer;
  if (explicitIndex != null) {
    answerIndex = typeof explicitIndex === "string" && /^\d+$/.test(explicitIndex.trim())
      ? Number(explicitIndex)
      : explicitIndex;
  } else if (typeof answer === "string") {
    const answerText = text(answer);
    const matches = sourceOptions.flatMap((option, index) =>
      answerText && optionText(option) === answerText ? [index] : []
    );
    if (matches.length === 1) {
      answerIndex = matches[0];
    } else if (matches.length === 0 && /^[A-D]$/i.test(answerText)) {
      answerIndex = answerText.toUpperCase().charCodeAt(0) - 65;
    }
  } else if (answer == null) {
    const marked = sourceOptions.flatMap((option, index) => option?.isCorrect === true ? [index] : []);
    answerIndex = marked.length === 1 ? marked[0] : null;
  }

  return {
    questionText: text(typeof question === "string" ? question : question?.questionText ?? question?.question ?? question?.text),
    options,
    correctAnswer: Number.isInteger(answerIndex) && options[answerIndex] ? answerIndex : null,
  };
};

export function normalizeQuiz(payload) {
  const source = payload?.test ?? payload?.quiz ?? payload;
  const quiz = Array.isArray(source) ? { questions: source } : source;
  const quizFields = ["name", "title", "subject", "duration", "durationMinutes", "numberOfQuestions", "questionCount", "questions", "results"];
  if (!quiz || typeof quiz !== "object" || !quizFields.some((field) => Object.hasOwn(quiz, field))) {
    return null;
  }

  const questionList = quiz.questions ?? quiz.results;
  const hasQuestions = Array.isArray(questionList);
  const questions = hasQuestions ? questionList.map(normalizeQuestion) : [];
  const declaredCount = Object.hasOwn(quiz, "numberOfQuestions") ? quiz.numberOfQuestions : quiz.questionCount;
  const count = positiveInteger(declaredCount === undefined ? questions.length : declaredCount);
  const numberOfQuestions = hasQuestions && count !== questions.length ? null : count;

  return {
    name: text(quiz.name ?? quiz.title),
    subject: text(typeof quiz.subject === "string" ? quiz.subject : quiz.subject?.name),
    duration: positiveInteger(quiz.durationMinutes ?? quiz.duration),
    numberOfQuestions,
    questions,
  };
}
