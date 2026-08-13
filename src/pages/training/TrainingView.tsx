import React, { useEffect, useState } from 'react';
import { TrainingCourse, QuizQuestion } from '../../types';
import { apiFetch } from '../../api/client';
import { API_ENDPOINTS } from '../../api/endpoints';

const CATEGORIES = ['법정필수', '기술교육', '온보딩'];

const CourseDetailModal: React.FC<{
  course: TrainingCourse;
  onClose: () => void;
  onSave: (updated: TrainingCourse) => void;
  onDelete: () => void;
}> = ({ course, onClose, onSave, onDelete }) => {
  const [title, setTitle] = useState(course.title);
  const [category, setCategory] = useState(course.category);
  const [description, setDescription] = useState(course.description ?? '');
  const [dueDate, setDueDate] = useState(course.dueDate);
  const [totalAssignees, setTotalAssignees] = useState(course.totalAssignees);
  const [saving, setSaving] = useState(false);

  const [quiz, setQuiz] = useState<QuizQuestion[]>([]);
  const [quizLoading, setQuizLoading] = useState(true);
  const [newQuestion, setNewQuestion] = useState('');
  const [newChoices, setNewChoices] = useState(['', '']);
  const [newCorrectIndex, setNewCorrectIndex] = useState(0);

  useEffect(() => {
    apiFetch<QuizQuestion[]>(API_ENDPOINTS.TRAINING.QUIZ_LIST(course.id))
      .then(setQuiz)
      .finally(() => setQuizLoading(false));
  }, [course.id]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const updated = await apiFetch<TrainingCourse>(API_ENDPOINTS.TRAINING.UPDATE(course.id), {
        method: 'PATCH',
        body: JSON.stringify({ title, category, description, dueDate, totalAssignees })
      });
      onSave(updated);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!confirm('이 교육 과정을 삭제하시겠습니까?')) return;
    await apiFetch(API_ENDPOINTS.TRAINING.DELETE(course.id), { method: 'DELETE' });
    onDelete();
  };

  const addChoice = () => setNewChoices((prev) => [...prev, '']);
  const updateChoice = (idx: number, value: string) => setNewChoices((prev) => prev.map((c, i) => (i === idx ? value : c)));
  const removeChoice = (idx: number) => {
    setNewChoices((prev) => prev.filter((_, i) => i !== idx));
    if (newCorrectIndex >= idx && newCorrectIndex > 0) setNewCorrectIndex((v) => v - 1);
  };

  const handleAddQuestion = async (e: React.FormEvent) => {
    e.preventDefault();
    const choices = newChoices.map((c) => c.trim()).filter(Boolean);
    if (!newQuestion.trim() || choices.length < 2) return;
    const created = await apiFetch<QuizQuestion>(API_ENDPOINTS.TRAINING.QUIZ_CREATE(course.id), {
      method: 'POST',
      body: JSON.stringify({ question: newQuestion.trim(), choices, correctIndex: newCorrectIndex })
    });
    setQuiz((prev) => [...prev, created]);
    setNewQuestion('');
    setNewChoices(['', '']);
    setNewCorrectIndex(0);
  };

  const handleDeleteQuestion = async (questionId: string) => {
    await apiFetch(API_ENDPOINTS.TRAINING.QUIZ_DELETE(questionId), { method: 'DELETE' });
    setQuiz((prev) => prev.filter((q) => q.id !== questionId));
  };

  return (
    <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl max-w-2xl w-full border border-slate-200 shadow-2xl max-h-[90vh] overflow-y-auto">
        <form onSubmit={handleSave} className="p-6 space-y-4">
          <div className="flex justify-between items-center border-b border-slate-100 pb-3">
            <h3 className="text-lg font-bold text-slate-900">교육 과정 상세 / 수정 — {course.id}</h3>
            <button type="button" onClick={onClose} className="text-slate-400 hover:text-slate-600 text-lg font-bold">✕</button>
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">과정명</label>
            <input type="text" required value={title} onChange={e => setTitle(e.target.value)} className="w-full bg-slate-100 px-3 py-2 rounded-lg text-sm border-none focus:ring-2 focus:ring-blue-500" />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">교육 상세 설명</label>
            <textarea rows={3} value={description} onChange={e => setDescription(e.target.value)} placeholder="교육 목적, 대상, 방식 등 세부 내용을 입력하세요." className="w-full bg-slate-100 px-3 py-2 rounded-lg text-sm border-none focus:ring-2 focus:ring-blue-500" />
          </div>
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">구분</label>
              <select value={category} onChange={e => setCategory(e.target.value)} className="w-full bg-slate-100 px-3 py-2 rounded-lg text-sm border-none font-medium">
                {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">완료 기한</label>
              <input type="date" required value={dueDate} onChange={e => setDueDate(e.target.value)} className="w-full bg-slate-100 px-3 py-2 rounded-lg text-sm border-none focus:ring-2 focus:ring-blue-500" />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">대상 인원</label>
              <input type="number" min={1} required value={totalAssignees} onChange={e => setTotalAssignees(Number(e.target.value))} className="w-full bg-slate-100 px-3 py-2 rounded-lg text-sm border-none focus:ring-2 focus:ring-blue-500" />
            </div>
          </div>

          <div className="flex justify-between items-center pt-2">
            <button type="button" onClick={handleDelete} className="text-xs text-red-600 hover:underline font-bold">과정 삭제</button>
            <div className="flex gap-2">
              <button type="button" onClick={onClose} className="bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs px-4 py-2 rounded-lg font-medium">취소</button>
              <button type="submit" disabled={saving} className="bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white text-xs px-4 py-2 rounded-lg font-bold">
                {saving ? '저장 중...' : '저장'}
              </button>
            </div>
          </div>

          <hr className="border-slate-100" />

          <div>
            <h4 className="text-sm font-bold text-slate-800 mb-3">퀴즈 문항 관리</h4>
            {quizLoading ? (
              <div className="text-xs text-slate-500">불러오는 중...</div>
            ) : (
              <div className="space-y-2 mb-4">
                {quiz.length === 0 && <div className="text-xs text-slate-400">등록된 문항이 없습니다.</div>}
                {quiz.map((q, idx) => (
                  <div key={q.id} className="p-3 bg-slate-50 rounded-lg border border-slate-100 text-xs">
                    <div className="flex justify-between items-start">
                      <div className="font-bold text-slate-800">Q{idx + 1}. {q.question}</div>
                      <button type="button" onClick={() => handleDeleteQuestion(q.id)} className="text-red-500 hover:underline shrink-0 ml-2">삭제</button>
                    </div>
                    <ul className="mt-1.5 space-y-0.5">
                      {q.choices.map((choice, i) => (
                        <li key={i} className={i === q.correctIndex ? 'text-emerald-600 font-bold' : 'text-slate-600'}>
                          {i === q.correctIndex ? '✓ ' : '· '}{choice}
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            )}

            <div className="p-3 bg-white border border-dashed border-slate-300 rounded-lg space-y-2">
              <label className="block text-xs font-bold text-slate-700">새 문항 추가</label>
              <input type="text" placeholder="문제 내용" value={newQuestion} onChange={e => setNewQuestion(e.target.value)} className="w-full bg-slate-100 px-3 py-2 rounded-lg text-xs border-none focus:ring-2 focus:ring-blue-500" />
              {newChoices.map((choice, idx) => (
                <div key={idx} className="flex items-center gap-2">
                  <input type="radio" name="correct" checked={newCorrectIndex === idx} onChange={() => setNewCorrectIndex(idx)} title="정답으로 지정" />
                  <input type="text" placeholder={`보기 ${idx + 1}`} value={choice} onChange={e => updateChoice(idx, e.target.value)} className="flex-1 bg-slate-100 px-3 py-1.5 rounded-lg text-xs border-none focus:ring-2 focus:ring-blue-500" />
                  {newChoices.length > 2 && (
                    <button type="button" onClick={() => removeChoice(idx)} className="text-slate-400 hover:text-red-500 text-xs">✕</button>
                  )}
                </div>
              ))}
              <div className="flex justify-between items-center pt-1">
                <button type="button" onClick={addChoice} className="text-xs text-blue-600 font-bold hover:underline">+ 보기 추가</button>
                <button type="button" onClick={handleAddQuestion} className="bg-slate-800 hover:bg-slate-900 text-white text-xs px-3 py-1.5 rounded-lg font-bold">문항 추가</button>
              </div>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};

export const TrainingView: React.FC = () => {
  const [courses, setCourses] = useState<TrainingCourse[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [selectedCourse, setSelectedCourse] = useState<TrainingCourse | null>(null);

  const [newTitle, setNewTitle] = useState('');
  const [newCategory, setNewCategory] = useState('법정필수');
  const [newDescription, setNewDescription] = useState('');
  const [newDueDate, setNewDueDate] = useState('');
  const [newTotalAssignees, setNewTotalAssignees] = useState(10);

  useEffect(() => {
    apiFetch<TrainingCourse[]>(API_ENDPOINTS.TRAINING.LIST)
      .then(setCourses)
      .finally(() => setLoading(false));
  }, []);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() || !newDueDate) return;
    const created = await apiFetch<TrainingCourse>(API_ENDPOINTS.TRAINING.CREATE, {
      method: 'POST',
      body: JSON.stringify({ title: newTitle, category: newCategory, description: newDescription, dueDate: newDueDate, totalAssignees: newTotalAssignees })
    });
    setCourses((prev) => [created, ...prev]);
    setNewTitle('');
    setNewDescription('');
    setNewDueDate('');
    setNewTotalAssignees(10);
    setShowAddModal(false);
  };

  const bumpCompleted = async (e: React.MouseEvent, course: TrainingCourse) => {
    e.stopPropagation();
    const nextCount = Math.min(course.completedCount + 1, course.totalAssignees);
    const updated = await apiFetch<TrainingCourse>(API_ENDPOINTS.TRAINING.UPDATE_PROGRESS(course.id), {
      method: 'PATCH',
      body: JSON.stringify({ completedCount: nextCount })
    });
    setCourses((prev) => prev.map((c) => (c.id === course.id ? updated : c)));
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center border-b border-slate-200 pb-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">보안 교육 & 퀴즈 (Training)</h1>
          <p className="text-sm text-slate-500 mt-1">법정의무교육 및 기술 교육 과정별 이수 현황을 추적하는 모듈입니다. 행을 클릭하면 상세 수정 및 퀴즈 문항을 관리할 수 있습니다.</p>
        </div>
        <button
          onClick={() => setShowAddModal(true)}
          className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-xs font-semibold"
        >
          + 교육 과정 등록
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
          <div className="text-xs text-slate-500 font-bold">전체 과정 수</div>
          <div className="text-2xl font-bold text-slate-800 mt-1">{courses.length} 건</div>
        </div>
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
          <div className="text-xs text-slate-500 font-bold">진행중</div>
          <div className="text-2xl font-bold text-orange-600 mt-1">{courses.filter(c => c.status === '진행중').length} 건</div>
        </div>
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
          <div className="text-xs text-slate-500 font-bold">완료</div>
          <div className="text-2xl font-bold text-emerald-600 mt-1">{courses.filter(c => c.status === '완료').length} 건</div>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        {loading ? (
          <div className="p-6 text-sm text-slate-500">불러오는 중...</div>
        ) : (
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs text-slate-500 uppercase border-b border-slate-200">
              <tr>
                <th className="px-6 py-3 font-semibold">과정 ID</th>
                <th className="px-6 py-3 font-semibold">구분</th>
                <th className="px-6 py-3 font-semibold">과정명</th>
                <th className="px-6 py-3 font-semibold">완료 기한</th>
                <th className="px-6 py-3 font-semibold">이수 현황</th>
                <th className="px-6 py-3 font-semibold text-right">상태</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {courses.map((c) => (
                <tr key={c.id} onClick={() => setSelectedCourse(c)} className="hover:bg-slate-50 cursor-pointer">
                  <td className="px-6 py-4 font-mono text-xs font-bold text-blue-600">{c.id}</td>
                  <td className="px-6 py-4"><span className="bg-slate-100 px-2 py-0.5 rounded text-xs text-slate-700">{c.category}</span></td>
                  <td className="px-6 py-4 font-medium text-slate-800">{c.title}</td>
                  <td className="px-6 py-4 text-xs font-mono text-slate-500">{c.dueDate}</td>
                  <td className="px-6 py-4">
                    <button
                      onClick={(e) => bumpCompleted(e, c)}
                      disabled={c.completedCount >= c.totalAssignees}
                      className="text-xs font-mono font-bold text-slate-700 hover:text-blue-600 disabled:opacity-50 disabled:cursor-default"
                      title="클릭 시 이수자 +1"
                    >
                      {c.completedCount} / {c.totalAssignees}명
                    </button>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <span className={`text-xs px-2.5 py-0.5 rounded-full font-bold ${
                      c.status === '완료' ? 'bg-green-100 text-green-700' :
                      c.status === '진행중' ? 'bg-orange-100 text-orange-700' : 'bg-slate-100 text-slate-600'
                    }`}>
                      {c.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {showAddModal && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <form onSubmit={handleAdd} className="bg-white rounded-2xl max-w-lg w-full border border-slate-200 shadow-2xl p-6 space-y-4">
            <h3 className="text-lg font-bold text-slate-900 border-b border-slate-100 pb-3">교육 과정 등록</h3>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">과정명</label>
              <input type="text" required value={newTitle} onChange={e => setNewTitle(e.target.value)} className="w-full bg-slate-100 px-3 py-2 rounded-lg text-sm border-none focus:ring-2 focus:ring-blue-500" />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">교육 상세 설명 (선택)</label>
              <textarea rows={2} value={newDescription} onChange={e => setNewDescription(e.target.value)} className="w-full bg-slate-100 px-3 py-2 rounded-lg text-sm border-none focus:ring-2 focus:ring-blue-500" />
            </div>
            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">구분</label>
                <select value={newCategory} onChange={e => setNewCategory(e.target.value)} className="w-full bg-slate-100 px-3 py-2 rounded-lg text-sm border-none font-medium">
                  {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">완료 기한</label>
                <input type="date" required value={newDueDate} onChange={e => setNewDueDate(e.target.value)} className="w-full bg-slate-100 px-3 py-2 rounded-lg text-sm border-none focus:ring-2 focus:ring-blue-500" />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">대상 인원</label>
                <input type="number" min={1} required value={newTotalAssignees} onChange={e => setNewTotalAssignees(Number(e.target.value))} className="w-full bg-slate-100 px-3 py-2 rounded-lg text-sm border-none focus:ring-2 focus:ring-blue-500" />
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setShowAddModal(false)} className="bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs px-4 py-2 rounded-lg font-medium">취소</button>
              <button type="submit" className="bg-blue-600 hover:bg-blue-700 text-white text-xs px-4 py-2 rounded-lg font-bold">등록</button>
            </div>
          </form>
        </div>
      )}

      {selectedCourse && (
        <CourseDetailModal
          course={selectedCourse}
          onClose={() => setSelectedCourse(null)}
          onSave={(updated) => {
            setCourses((prev) => prev.map((c) => (c.id === updated.id ? updated : c)));
            setSelectedCourse(null);
          }}
          onDelete={() => {
            setCourses((prev) => prev.filter((c) => c.id !== selectedCourse.id));
            setSelectedCourse(null);
          }}
        />
      )}
    </div>
  );
};
