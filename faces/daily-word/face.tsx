"use client";

import React, { useState, useEffect } from "react";
import { Volume2, RotateCcw, BookOpen, Trash2 } from "lucide-react";
import { TextContent } from "@/components/ui/text-content";
import content from "./face.content.json";
import controlsData from "./face.controls.json";

interface Task {
  question: string;
  questionTranslation: string;
  correctAnswer: string;
  options: string[];
}

const randomEnglishWords = [
  "sleep", "music", "happy", "river", "house", "computer",
  "flower", "sky", "mountain", "book", "tree", "sun",
  "moon", "cat", "dog", "chair", "table", "window"
];

const randomUkrainianWords = [
  "сон", "музика", "щасливий", "річка", "дім", "комп’ютер",
  "квітка", "небо", "гора", "книга", "дерево", "сонце",
  "місяць", "кіт", "собака", "стілець", "вікно"
];

export default function DailyWordFace() {
  const [currentDay, setCurrentDay] = useState(1);
  const [showAnalysis, setShowAnalysis] = useState(false);
  const [showTest, setShowTest] = useState(false);
  const [taskAnswers, setTaskAnswers] = useState(["", ""]);
  const [errors, setErrors] = useState([false, false]);
  const [completedWords, setCompletedWords] = useState<Set<number>>(new Set());
  const [reviewWords, setReviewWords] = useState<Set<number>>(new Set());

  // Зберігаємо фіксовані варіанти для кожного дня
  const [tasksForDay, setTasksForDay] = useState<Task[]>([]);

  useEffect(() => {
    const savedDay = localStorage.getItem("currentDay");
    const savedCompleted = localStorage.getItem("completedWords");
    const savedReview = localStorage.getItem("reviewWords");

    if (savedDay) setCurrentDay(parseInt(savedDay));
    if (savedCompleted) setCompletedWords(new Set(JSON.parse(savedCompleted)));
    if (savedReview) setReviewWords(new Set(JSON.parse(savedReview)));
  }, []);

  useEffect(() => {
    localStorage.setItem("currentDay", currentDay.toString());
    localStorage.setItem("completedWords", JSON.stringify([...completedWords]));
    localStorage.setItem("reviewWords", JSON.stringify([...reviewWords]));
  }, [currentDay, completedWords, reviewWords]);

  const cardRadius = controlsData.controls.cardRadius?.value ?? 16;
  const wordData = content.words.rows[currentDay - 1] || content.words.rows[0];

  // Функції для генерації неправильних варіантів
  const generateFakeAnswers = (correct: string, wordList: string[], count: number = 3) => {
    const options = new Set<string>();
    while (options.size < count) {
      const word = wordList[Math.floor(Math.random() * wordList.length)];
      if (word !== correct) options.add(word);
    }
    return Array.from(options);
  };

  const shuffleArray = (arr: string[]) => {
    return arr
      .map((value) => ({ value, sort: Math.random() }))
      .sort((a, b) => a.sort - b.sort)
      .map(({ value }) => value);
  };

  // Генеруємо варіанти лише один раз при завантаженні компонента
  useEffect(() => {
    const firstTask: Task = {
      question: `Оберіть правильний переклад слова '${wordData.word}'`,
      questionTranslation: "Choose the correct translation",
      correctAnswer: wordData.translation,
      options: shuffleArray([wordData.translation, ...generateFakeAnswers(wordData.translation, randomUkrainianWords)]),
    };

    const secondTask: Task = {
      question: `Яке слово пропущене? '${wordData.exampleSentence.replace(wordData.word, "___")}'`,
      questionTranslation: "What word is missing?",
      correctAnswer: wordData.word,
      options: shuffleArray([wordData.word, ...generateFakeAnswers(wordData.word, randomEnglishWords)]),
    };

    setTasksForDay([firstTask, secondTask]);
  }, [currentDay]);

  const checkAnswers = () => {
    if (tasksForDay.length === 0) return;

    const newErrors = taskAnswers.map((answer, idx) =>
      answer.toLowerCase().trim() !== tasksForDay[idx].correctAnswer.toLowerCase().trim()
    );
    setErrors(newErrors);
    if (!newErrors.some(e => e)) {
      setCompletedWords(prev => new Set([...prev, currentDay]));
    }
  };

  const resetAnswers = () => {
    setTaskAnswers(["", ""]);
    setErrors([false, false]);
  };

  const playAudio = () => {
    const utterance = new SpeechSynthesisUtterance(wordData.word);
    utterance.lang = 'en-US';
    speechSynthesis.speak(utterance);
  };

  const addToReview = () => {
    setReviewWords(prev => new Set([...prev, currentDay]));
  };

  const resetStatistics = () => {
    if (confirm("Ви впевнені, що хочете скинути всю статистику?")) {
      setCompletedWords(new Set());
      setReviewWords(new Set());
      setCurrentDay(1);
      resetAnswers();
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-purple-50 to-pink-50 py-12 px-4">
      <div className="max-w-4xl mx-auto">
        {/* Заголовок */}
        <div className="text-center mb-12">
          <TextContent className="text-5xl font-bold text-gray-900 mb-4" content={content.title.content} />
          <TextContent className="text-xl text-gray-600" content={content.subtitle.content} />
          <div className="mt-4 text-lg text-gray-700">
            День {currentDay} з {content.words.rows.length}
          </div>
        </div>

        {/* Картка слова */}
        <div className="bg-white shadow-2xl p-8 mb-8" style={{ borderRadius: cardRadius }}>
          <div className="text-center mb-8">
            <div className="flex items-center justify-center gap-4 mb-4">
              <h2 className="text-6xl font-bold text-indigo-600">{wordData.word}</h2>
              <button onClick={playAudio} className="p-3 bg-sky-500 hover:bg-sky-600 text-white rounded-full" title="Послухати">
                <Volume2 size={28} />
              </button>
            </div>
            <p className="text-3xl text-gray-700 font-medium">{wordData.translation}</p>
          </div>

          {/* Приклад */}
          <div className="bg-indigo-50 p-6 rounded-xl mb-8">
            <p className="text-xl text-gray-800 mb-2 italic">"{wordData.exampleSentence}"</p>
            <p className="text-lg text-gray-600">{wordData.exampleTranslation}</p>
          </div>

          {/* Кнопки */}
          <div className="flex gap-4 mb-8 flex-wrap">
            <button onClick={() => setShowTest(!showTest)} className="flex-1 min-w-[200px] py-4 px-6 bg-lime-500 hover:bg-lime-600 text-white font-bold rounded-xl text-lg">
              {showTest ? "Сховати тест" : "Почати тест"}
            </button>
            <button onClick={addToReview} className="flex-1 min-w-[200px] py-4 px-6 bg-sky-500 hover:bg-sky-600 text-white font-bold rounded-xl text-lg">
              Додати в повторення
            </button>
            <button onClick={() => setShowAnalysis(!showAnalysis)} className="flex-1 min-w-[200px] py-4 px-6 bg-purple-500 hover:bg-purple-600 text-white font-bold rounded-xl flex items-center justify-center gap-2 text-lg">
              <BookOpen size={20} />
              {showAnalysis ? "Сховати розбір" : "Показати розбір"}
            </button>
          </div>

          {/* Тест */}
          {showTest && tasksForDay.length > 0 && (
            <div className="space-y-6">
              {tasksForDay.map((task, idx) => (
                <div key={idx} className="bg-gray-50 p-6 rounded-xl">
                  <p className="text-xl font-semibold text-gray-900 mb-2">{task.question}</p>
                  <p className="text-lg text-gray-600 mb-4 italic">{task.questionTranslation}</p>
                  <div className="space-y-3">
                    {task.options.map((option, optIdx) => (
                      <label key={optIdx} className={`block p-4 rounded-lg border-2 cursor-pointer transition-all text-black ${
                        taskAnswers[idx] === option
                          ? errors[idx]
                            ? "border-red-500 bg-red-50"
                            : "border-indigo-500 bg-indigo-50"
                          : "border-gray-300 bg-white hover:border-indigo-300"
                      }`}>
                        <input
                          type="radio"
                          name={`task-${idx}`}
                          value={option}
                          checked={taskAnswers[idx] === option}
                          onChange={(e) => {
                            const newAnswers = [...taskAnswers];
                            newAnswers[idx] = e.target.value;
                            setTaskAnswers(newAnswers);
                            const newErrors = [...errors];
                            newErrors[idx] = false;
                            setErrors(newErrors);
                          }}
                          className="mr-3"
                        />
                        <span className="text-lg">{option}</span>
                      </label>
                    ))}
                  </div>
                  {errors[idx] && (
                    <div className="mt-4 p-4 bg-red-100 border-2 border-red-500 rounded-lg">
                      <p className="text-red-800 font-semibold text-lg">
                        ❌ Помилка! Правильна відповідь: {task.correctAnswer}
                      </p>
                    </div>
                  )}
                </div>
              ))}

              <div className="flex gap-4 mt-8">
                <button onClick={checkAnswers} className="flex-1 py-4 px-6 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl text-lg">Перевірити відповіді</button>
                <button onClick={resetAnswers} className="py-4 px-6 bg-gray-300 hover:bg-gray-400 text-gray-800 font-bold rounded-xl flex items-center gap-2 text-lg">
                  <RotateCcw size={20} /> Скинути
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Статистика */}
        <div className="bg-white shadow-xl p-6" style={{ borderRadius: cardRadius }}>
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-2xl font-bold text-gray-900">Статистика</h3>
            <button onClick={resetStatistics} className="py-2 px-4 bg-red-500 hover:bg-red-600 text-white font-bold rounded-lg flex items-center gap-2">
              <Trash2 size={18} /> Скинути статистику
            </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-green-50 p-4 rounded-lg text-center">
              <div className="text-4xl font-bold text-green-600">{completedWords.size}</div>
              <div className="text-gray-700 mt-2">Вивчено слів</div>
            </div>
            <div className="bg-amber-50 p-4 rounded-lg text-center">
              <div className="text-4xl font-bold text-amber-600">{reviewWords.size}</div>
              <div className="text-gray-700 mt-2">На повторення</div>
            </div>
            <div className="bg-indigo-50 p-4 rounded-lg text-center">
              <div className="text-4xl font-bold text-indigo-600">{content.words.rows.length - completedWords.size}</div>
              <div className="text-gray-700 mt-2">Залишилось слів</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
