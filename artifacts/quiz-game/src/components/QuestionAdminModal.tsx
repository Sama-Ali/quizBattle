import { useMemo, useState } from "react";
import type { Question } from "../types/game";

interface QuestionAdminModalProps {
  open: boolean;
  questions: Question[];
  onClose: () => void;
  onAddQuestion: (q: Omit<Question, "id">) => void;
  onUpdateQuestion: (q: Question) => void;
  onDeleteQuestion: (id: number) => void;
  checkPassword: (value: string) => boolean;
}

const DEFAULT_CATEGORY = "أول درس";

export default function QuestionAdminModal({
  open,
  questions,
  onClose,
  onAddQuestion,
  onUpdateQuestion,
  onDeleteQuestion,
  checkPassword,
}: QuestionAdminModalProps) {
  const [authenticated, setAuthenticated] = useState(false);
  const [passwordInput, setPasswordInput] = useState("");
  const [authError, setAuthError] = useState("");

  const [editingId, setEditingId] = useState<number | null>(null);
  const [text, setText] = useState("");
  const [answer, setAnswer] = useState("");
  const [selectedCategory, setSelectedCategory] = useState(DEFAULT_CATEGORY);
  const [customCategory, setCustomCategory] = useState("");
  const [formError, setFormError] = useState("");

  const categories = useMemo(() => {
    const set = new Set(questions.map((q) => q.category.trim()).filter(Boolean));
    set.add(DEFAULT_CATEGORY);
    return Array.from(set);
  }, [questions]);

  if (!open) return null;

  const resetForm = () => {
    setEditingId(null);
    setText("");
    setAnswer("");
    setSelectedCategory(DEFAULT_CATEGORY);
    setCustomCategory("");
    setFormError("");
  };

  const effectiveCategory = (customCategory.trim() || selectedCategory).trim();

  const handleSave = () => {
    const trimmedText = text.trim();
    const trimmedAnswer = answer.trim();
    if (!trimmedText || !trimmedAnswer || !effectiveCategory) {
      setFormError("يرجى تعبئة السؤال والإجابة والتصنيف.");
      return;
    }

    if (editingId === null) {
      onAddQuestion({
        text: trimmedText,
        answer: trimmedAnswer,
        category: effectiveCategory,
      });
    } else {
      onUpdateQuestion({
        id: editingId,
        text: trimmedText,
        answer: trimmedAnswer,
        category: effectiveCategory,
      });
    }
    resetForm();
  };

  const handleEdit = (q: Question) => {
    setEditingId(q.id);
    setText(q.text);
    setAnswer(q.answer);
    setSelectedCategory(q.category || DEFAULT_CATEGORY);
    setCustomCategory("");
    setFormError("");
  };

  const handleAuth = () => {
    if (checkPassword(passwordInput)) {
      setAuthenticated(true);
      setAuthError("");
      setPasswordInput("");
      return;
    }
    setAuthError("كلمة المرور غير صحيحة.");
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 p-4 flex items-start justify-center overflow-y-auto">
      <div className="w-full max-w-4xl bg-white rounded-2xl shadow-2xl p-5" dir="rtl">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-2xl font-bold text-gray-800">إدارة الأسئلة</h2>
          <button
            onClick={onClose}
            className="px-3 py-1.5 rounded-lg bg-gray-100 hover:bg-gray-200 text-gray-600"
          >
            إغلاق
          </button>
        </div>

        {!authenticated ? (
          <div className="max-w-md mx-auto flex flex-col gap-2">
            <p className="text-gray-600">أدخل كلمة مرور المشرف للمتابعة</p>
            <input
              type="password"
              value={passwordInput}
              onChange={(e) => setPasswordInput(e.target.value)}
              className="rounded-lg border border-gray-300 px-3 py-2 text-lg focus:outline-none focus:ring-2 focus:ring-indigo-300"
              placeholder="كلمة المرور"
            />
            {authError && <p className="text-sm text-red-600">{authError}</p>}
            <button
              onClick={handleAuth}
              className="mt-1 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white py-2.5 font-bold"
            >
              دخول
            </button>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 gap-4">
            <div className="rounded-xl border border-gray-200 p-3 space-y-3">
              <h3 className="font-bold text-lg text-gray-700">
                {editingId === null ? "إضافة سؤال جديد" : `تعديل السؤال #${editingId}`}
              </h3>

              <div className="space-y-1">
                <label className="text-sm text-gray-500">السؤال</label>
                <textarea
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                  className="w-full min-h-[100px] rounded-lg border border-gray-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-300"
                  placeholder="اكتب نص السؤال"
                />
              </div>

              <div className="space-y-1">
                <label className="text-sm text-gray-500">الإجابة</label>
                <input
                  value={answer}
                  onChange={(e) => setAnswer(e.target.value)}
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-300"
                  placeholder="اكتب الإجابة"
                />
              </div>

              <div className="space-y-1">
                <label className="text-sm text-gray-500">التصنيف</label>
                <div className="flex flex-wrap gap-2">
                  {categories.map((cat) => (
                    <button
                      key={cat}
                      onClick={() => {
                        setSelectedCategory(cat);
                        setCustomCategory("");
                      }}
                      className={`px-2.5 py-1 rounded-full border text-sm ${
                        customCategory.trim()
                          ? "border-gray-300 text-gray-500"
                          : selectedCategory === cat
                            ? "border-indigo-600 bg-indigo-50 text-indigo-700"
                            : "border-gray-300 text-gray-600 hover:bg-gray-50"
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
                <input
                  value={customCategory}
                  onChange={(e) => setCustomCategory(e.target.value)}
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-300"
                  placeholder="أو اكتب تصنيفاً جديداً"
                />
              </div>

              {formError && <p className="text-sm text-red-600">{formError}</p>}

              <div className="flex gap-2">
                <button
                  onClick={handleSave}
                  className="flex-1 rounded-lg bg-green-600 hover:bg-green-700 text-white py-2.5 font-bold"
                >
                  {editingId === null ? "إضافة" : "حفظ التعديل"}
                </button>
                {editingId !== null && (
                  <button
                    onClick={resetForm}
                    className="rounded-lg bg-gray-100 hover:bg-gray-200 text-gray-700 px-3"
                  >
                    إلغاء
                  </button>
                )}
              </div>
            </div>

            <div className="rounded-xl border border-gray-200 p-3">
              <h3 className="font-bold text-lg text-gray-700 mb-2">
                قائمة الأسئلة ({questions.length})
              </h3>
              <div className="max-h-[520px] overflow-y-auto space-y-2">
                {questions.map((q) => (
                  <div key={q.id} className="rounded-lg border border-gray-200 p-2.5 bg-gray-50">
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <span className="text-xs bg-white border border-gray-200 rounded-full px-2 py-0.5 text-gray-600">
                        {q.category || DEFAULT_CATEGORY}
                      </span>
                      <div className="flex gap-1.5">
                        <button
                          onClick={() => handleEdit(q)}
                          className="px-2 py-1 rounded-md bg-blue-600 hover:bg-blue-700 text-white text-sm"
                        >
                          تعديل
                        </button>
                        <button
                          onClick={() => {
                            if (questions.length <= 1) {
                              setFormError("لا يمكن حذف آخر سؤال.");
                              return;
                            }
                            onDeleteQuestion(q.id);
                            if (editingId === q.id) resetForm();
                          }}
                          className="px-2 py-1 rounded-md bg-red-500 hover:bg-red-600 text-white text-sm"
                        >
                          حذف
                        </button>
                      </div>
                    </div>
                    <p className="text-sm text-gray-800 font-semibold">{q.text}</p>
                    <p className="text-sm text-emerald-700 mt-1">{q.answer}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
