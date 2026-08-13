import React, { useEffect, useState } from 'react';
import { AdminUser, AuditLog, PasswordResetRequest } from '../../types';
import { apiFetch } from '../../api/client';
import { API_ENDPOINTS } from '../../api/endpoints';
import { useAuth } from '../../context/AuthContext';

const MASTER_ADMIN_EMAIL = 'y0220.hong@samsung.com';

const EditUserModal: React.FC<{
  target: AdminUser;
  onSave: (fields: { name: string; email: string; role: 'admin' | 'member'; status: 'pending' | 'approved' | 'rejected' }) => Promise<void>;
  onClose: () => void;
}> = ({ target, onSave, onClose }) => {
  const [name, setName] = useState(target.name);
  const [email, setEmail] = useState(target.email);
  const [role, setRole] = useState<'admin' | 'member'>(target.role);
  const [status, setStatus] = useState<'pending' | 'approved' | 'rejected'>(target.status);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      await onSave({ name, email, role, status });
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : '사용자 정보 수정에 실패했습니다.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-xs z-50 flex items-center justify-center p-4">
      <form onSubmit={handleSubmit} className="bg-white rounded-xl shadow-2xl border border-[#c2c6d8] max-w-sm w-full p-6 space-y-3">
        <div className="flex justify-between items-center border-b border-[#e1e3e4] pb-2">
          <h3 className="text-base font-bold text-[#191c1d]">사용자 정보 수정</h3>
          <button type="button" onClick={onClose} className="text-[#424656] hover:text-[#191c1d]">✕</button>
        </div>
        <div>
          <label className="block text-xs font-bold text-[#191c1d] mb-1">이름</label>
          <input type="text" required value={name} onChange={(e) => setName(e.target.value)} className="w-full px-3 py-2 bg-[#f8f9fa] rounded-lg text-sm border border-[#c2c6d8] focus:outline-none focus:ring-2 focus:ring-[#004ecb]" />
        </div>
        <div>
          <label className="block text-xs font-bold text-[#191c1d] mb-1">이메일</label>
          <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className="w-full px-3 py-2 bg-[#f8f9fa] rounded-lg text-sm border border-[#c2c6d8] focus:outline-none focus:ring-2 focus:ring-[#004ecb]" />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-bold text-[#191c1d] mb-1">권한</label>
            <select value={role} onChange={(e) => setRole(e.target.value as 'admin' | 'member')} className="w-full px-3 py-2 bg-white rounded-lg text-sm border border-[#c2c6d8] font-bold">
              <option value="member">일반 사용자</option>
              <option value="admin">관리자</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-bold text-[#191c1d] mb-1">상태</label>
            <select value={status} onChange={(e) => setStatus(e.target.value as 'pending' | 'approved' | 'rejected')} className="w-full px-3 py-2 bg-white rounded-lg text-sm border border-[#c2c6d8] font-bold">
              <option value="approved">승인됨</option>
              <option value="pending">대기중</option>
              <option value="rejected">거절됨</option>
            </select>
          </div>
        </div>
        {error && <div className="text-xs text-red-600 bg-red-50 border border-red-100 rounded-lg px-3 py-2">{error}</div>}
        <div className="flex justify-end gap-2 pt-2">
          <button type="button" onClick={onClose} className="px-4 py-2 bg-[#f3f4f5] text-[#191c1d] text-xs rounded-lg font-bold">취소</button>
          <button type="submit" disabled={submitting} className="px-4 py-2 bg-[#004ecb] text-white text-xs rounded-lg font-bold hover:bg-[#0064ff] disabled:opacity-50">
            {submitting ? '저장 중...' : '저장'}
          </button>
        </div>
      </form>
    </div>
  );
};

interface SetPasswordTarget {
  email: string;
  onSubmit: (newPassword: string) => Promise<void>;
}

const SetPasswordModal: React.FC<{ target: SetPasswordTarget; onClose: () => void }> = ({ target, onClose }) => {
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (newPassword !== confirmPassword) {
      setError('비밀번호가 일치하지 않습니다.');
      return;
    }
    if (newPassword.length < 8) {
      setError('비밀번호는 8자 이상이어야 합니다.');
      return;
    }
    setSubmitting(true);
    try {
      await target.onSubmit(newPassword);
      setDone(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : '비밀번호 설정에 실패했습니다.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-xs z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-xl shadow-2xl border border-[#c2c6d8] max-w-sm w-full p-6 space-y-4">
        {done ? (
          <div className="text-center space-y-4">
            <span className="material-symbols-outlined text-emerald-600 text-[36px]">check_circle</span>
            <h3 className="text-base font-bold text-[#191c1d]">비밀번호 설정 완료</h3>
            <p className="text-xs text-[#424656]">{target.email} 계정의 비밀번호가 변경되었습니다.</p>
            <button onClick={onClose} className="w-full bg-[#004ecb] hover:bg-[#0064ff] text-white text-sm font-bold py-2.5 rounded-lg">
              확인
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-3">
            <div className="flex justify-between items-center border-b border-[#e1e3e4] pb-2">
              <h3 className="text-base font-bold text-[#191c1d]">비밀번호 설정</h3>
              <button type="button" onClick={onClose} className="text-[#424656] hover:text-[#191c1d]">✕</button>
            </div>
            <p className="text-xs text-[#424656]">{target.email} 계정에 설정할 새 비밀번호를 입력하세요.</p>
            <div>
              <label className="block text-xs font-bold text-[#191c1d] mb-1">새 비밀번호 (8자 이상)</label>
              <input
                type="password"
                required
                minLength={8}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="w-full px-3 py-2 bg-[#f8f9fa] rounded-lg text-sm border border-[#c2c6d8] focus:outline-none focus:ring-2 focus:ring-[#004ecb]"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-[#191c1d] mb-1">새 비밀번호 확인</label>
              <input
                type="password"
                required
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="w-full px-3 py-2 bg-[#f8f9fa] rounded-lg text-sm border border-[#c2c6d8] focus:outline-none focus:ring-2 focus:ring-[#004ecb]"
              />
            </div>
            {error && (
              <div className="text-xs text-red-600 bg-red-50 border border-red-100 rounded-lg px-3 py-2">{error}</div>
            )}
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={onClose} className="px-4 py-2 bg-[#f3f4f5] text-[#191c1d] text-xs rounded-lg font-bold">
                취소
              </button>
              <button type="submit" disabled={submitting} className="px-4 py-2 bg-[#004ecb] text-white text-xs rounded-lg font-bold hover:bg-[#0064ff] disabled:opacity-50">
                {submitting ? '설정 중...' : '비밀번호 설정'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};

const CreateUserModal: React.FC<{ onCreate: (name: string, email: string, password: string) => Promise<void>; onClose: () => void }> = ({ onCreate, onClose }) => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      await onCreate(name, email, password);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : '계정 생성에 실패했습니다.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-xs z-50 flex items-center justify-center p-4">
      <form onSubmit={handleSubmit} className="bg-white rounded-xl shadow-2xl border border-[#c2c6d8] max-w-sm w-full p-6 space-y-3">
        <div className="flex justify-between items-center border-b border-[#e1e3e4] pb-2">
          <h3 className="text-base font-bold text-[#191c1d]">계정 생성</h3>
          <button type="button" onClick={onClose} className="text-[#424656] hover:text-[#191c1d]">✕</button>
        </div>
        <p className="text-xs text-[#424656]">관리자가 직접 계정을 생성하면 승인 절차 없이 즉시 로그인할 수 있습니다.</p>
        <div>
          <label className="block text-xs font-bold text-[#191c1d] mb-1">이름</label>
          <input type="text" required value={name} onChange={(e) => setName(e.target.value)} className="w-full px-3 py-2 bg-[#f8f9fa] rounded-lg text-sm border border-[#c2c6d8] focus:outline-none focus:ring-2 focus:ring-[#004ecb]" />
        </div>
        <div>
          <label className="block text-xs font-bold text-[#191c1d] mb-1">이메일</label>
          <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className="w-full px-3 py-2 bg-[#f8f9fa] rounded-lg text-sm border border-[#c2c6d8] focus:outline-none focus:ring-2 focus:ring-[#004ecb]" />
        </div>
        <div>
          <label className="block text-xs font-bold text-[#191c1d] mb-1">초기 비밀번호 (8자 이상)</label>
          <input type="password" required minLength={8} value={password} onChange={(e) => setPassword(e.target.value)} className="w-full px-3 py-2 bg-[#f8f9fa] rounded-lg text-sm border border-[#c2c6d8] focus:outline-none focus:ring-2 focus:ring-[#004ecb]" />
        </div>
        {error && <div className="text-xs text-red-600 bg-red-50 border border-red-100 rounded-lg px-3 py-2">{error}</div>}
        <div className="flex justify-end gap-2 pt-2">
          <button type="button" onClick={onClose} className="px-4 py-2 bg-[#f3f4f5] text-[#191c1d] text-xs rounded-lg font-bold">취소</button>
          <button type="submit" disabled={submitting} className="px-4 py-2 bg-[#004ecb] text-white text-xs rounded-lg font-bold hover:bg-[#0064ff] disabled:opacity-50">
            {submitting ? '생성 중...' : '계정 생성'}
          </button>
        </div>
      </form>
    </div>
  );
};

export const AdminSettingsView: React.FC = () => {
  const { user: currentUser } = useAuth();
  const [activeTab, setActiveTab] = useState<'users' | 'resets' | 'audit'>('users');
  const [showCreateUser, setShowCreateUser] = useState(false);
  const [editingUser, setEditingUser] = useState<AdminUser | null>(null);

  const [users, setUsers] = useState<AdminUser[]>([]);
  const [usersLoading, setUsersLoading] = useState(true);

  const [resets, setResets] = useState<PasswordResetRequest[]>([]);
  const [resetsLoading, setResetsLoading] = useState(true);

  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [logsLoading, setLogsLoading] = useState(true);

  const [passwordTarget, setPasswordTarget] = useState<SetPasswordTarget | null>(null);

  const loadUsers = () => {
    setUsersLoading(true);
    apiFetch<AdminUser[]>(API_ENDPOINTS.ADMIN.USERS).then(setUsers).finally(() => setUsersLoading(false));
  };

  const loadResets = () => {
    setResetsLoading(true);
    apiFetch<PasswordResetRequest[]>(API_ENDPOINTS.ADMIN.PASSWORD_RESETS).then(setResets).finally(() => setResetsLoading(false));
  };

  const loadLogs = () => {
    setLogsLoading(true);
    apiFetch<AuditLog[]>(API_ENDPOINTS.ADMIN.AUDIT_LOGS).then(setLogs).finally(() => setLogsLoading(false));
  };

  useEffect(() => {
    loadUsers();
    loadResets();
    loadLogs();
  }, []);

  const approve = async (id: string) => {
    const updated = await apiFetch<AdminUser>(API_ENDPOINTS.ADMIN.APPROVE_USER(id), { method: 'POST' });
    setUsers((prev) => prev.map((u) => (u.id === id ? updated : u)));
  };

  const reject = async (id: string) => {
    const updated = await apiFetch<AdminUser>(API_ENDPOINTS.ADMIN.REJECT_USER(id), { method: 'POST' });
    setUsers((prev) => prev.map((u) => (u.id === id ? updated : u)));
  };

  const openResetUserPassword = (u: AdminUser) => {
    setPasswordTarget({
      email: u.email,
      onSubmit: async (newPassword) => {
        await apiFetch<{ user: AdminUser }>(API_ENDPOINTS.ADMIN.RESET_USER_PASSWORD(u.id), {
          method: 'POST',
          body: JSON.stringify({ newPassword })
        });
      }
    });
  };

  const handleUpdateUser = async (fields: { name: string; email: string; role: 'admin' | 'member'; status: 'pending' | 'approved' | 'rejected' }) => {
    if (!editingUser) return;
    const updated = await apiFetch<AdminUser>(API_ENDPOINTS.ADMIN.UPDATE_USER(editingUser.id), {
      method: 'PATCH',
      body: JSON.stringify(fields)
    });
    setUsers((prev) => prev.map((u) => (u.id === editingUser.id ? updated : u)));
  };

  const handleDeleteUser = async (u: AdminUser) => {
    if (!confirm(`'${u.name}' (${u.email}) 계정을 삭제하시겠습니까? 이 작업은 되돌릴 수 없습니다.`)) return;
    await apiFetch(API_ENDPOINTS.ADMIN.DELETE_USER(u.id), { method: 'DELETE' });
    setUsers((prev) => prev.filter((item) => item.id !== u.id));
  };

  const openResolveRequest = (r: PasswordResetRequest) => {
    setPasswordTarget({
      email: r.email,
      onSubmit: async (newPassword) => {
        await apiFetch<{ user: AdminUser }>(API_ENDPOINTS.ADMIN.RESOLVE_PASSWORD_RESET(r.id), {
          method: 'POST',
          body: JSON.stringify({ newPassword })
        });
        setResets((prev) => prev.map((item) => (item.id === r.id ? { ...item, status: 'resolved' } : item)));
      }
    });
  };

  const pendingUsers = users.filter((u) => u.status === 'pending');
  const approvedUsers = users.filter((u) => u.status === 'approved');
  const rejectedUsers = users.filter((u) => u.status === 'rejected');
  const pendingResets = resets.filter((r) => r.status === 'pending');

  return (
    <div className="space-y-6 w-full text-left pb-12">
      <div>
        <h1 className="text-2xl text-[#191c1d] font-bold font-headline-page">관리자</h1>
        <p className="text-sm text-[#424656] mt-1 font-body-base">
          회원가입 승인, 비밀번호 초기화, 감사 로그를 관리합니다. 마스터 관리자 계정은 y0220.hong@samsung.com 한 곳으로 고정됩니다.
        </p>
      </div>

      <div className="border-b border-[#c2c6d8] flex gap-6 text-sm font-bold">
        <button
          onClick={() => setActiveTab('users')}
          className={`pb-2 border-b-2 ${activeTab === 'users' ? 'border-[#004ecb] text-[#004ecb]' : 'border-transparent text-[#424656]'}`}
        >
          사용자 승인 {pendingUsers.length > 0 && `(${pendingUsers.length})`}
        </button>
        <button
          onClick={() => setActiveTab('resets')}
          className={`pb-2 border-b-2 ${activeTab === 'resets' ? 'border-[#004ecb] text-[#004ecb]' : 'border-transparent text-[#424656]'}`}
        >
          비밀번호 재설정 요청 {pendingResets.length > 0 && `(${pendingResets.length})`}
        </button>
        <button
          onClick={() => setActiveTab('audit')}
          className={`pb-2 border-b-2 ${activeTab === 'audit' ? 'border-[#004ecb] text-[#004ecb]' : 'border-transparent text-[#424656]'}`}
        >
          감사 로그
        </button>
      </div>

      {activeTab === 'users' && (
        <>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-white p-4 rounded-xl border border-[#c2c6d8] shadow-xs">
              <div className="text-xs text-[#b45309] font-bold uppercase">승인 대기</div>
              <div className="text-2xl font-bold text-[#b45309] mt-1">{pendingUsers.length}건</div>
            </div>
            <div className="bg-white p-4 rounded-xl border border-[#c2c6d8] shadow-xs">
              <div className="text-xs text-[#166534] font-bold uppercase">승인됨</div>
              <div className="text-2xl font-bold text-[#166534] mt-1">{approvedUsers.length}건</div>
            </div>
            <div className="bg-white p-4 rounded-xl border border-[#c2c6d8] shadow-xs">
              <div className="text-xs text-[#93000a] font-bold uppercase">거절됨</div>
              <div className="text-2xl font-bold text-[#93000a] mt-1">{rejectedUsers.length}건</div>
            </div>
          </div>

          {usersLoading ? (
            <div className="text-xs text-[#424656]">불러오는 중...</div>
          ) : (
            <>
              {pendingUsers.length > 0 && (
                <div className="bg-white border border-[#c2c6d8] rounded-xl shadow-xs overflow-hidden">
                  <div className="p-4 bg-[#fef3c7]/40 border-b border-[#c2c6d8]">
                    <h2 className="font-bold text-sm text-[#191c1d]">승인 대기 중인 가입 신청</h2>
                  </div>
                  <div className="divide-y divide-[#e1e3e4]">
                    {pendingUsers.map((u) => (
                      <div key={u.id} className="p-4 flex justify-between items-center text-xs">
                        <div>
                          <div className="font-bold text-[#191c1d]">{u.name}</div>
                          <div className="text-[#424656]">{u.email} • 신청일: {u.createdAt.slice(0, 10)}</div>
                        </div>
                        <div className="flex gap-2">
                          <button onClick={() => approve(u.id)} className="bg-[#004ecb] text-white px-3 py-1.5 rounded-lg font-bold hover:bg-[#0064ff]">승인</button>
                          <button onClick={() => reject(u.id)} className="bg-[#ffdad6] text-[#93000a] px-3 py-1.5 rounded-lg font-bold hover:bg-[#ffc7c2]">거절</button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="bg-white border border-[#c2c6d8] rounded-xl shadow-xs overflow-hidden">
                <div className="p-4 bg-[#f8f9fa] border-b border-[#c2c6d8] flex justify-between items-center">
                  <h2 className="font-bold text-sm text-[#191c1d]">전체 사용자 목록</h2>
                  <button
                    onClick={() => setShowCreateUser(true)}
                    className="bg-[#004ecb] text-white px-3 py-1.5 rounded-lg font-bold hover:bg-[#0064ff] text-xs flex items-center gap-1"
                  >
                    <span className="material-symbols-outlined text-[16px]">person_add</span>
                    계정 생성
                  </button>
                </div>
                <table className="w-full text-left text-xs">
                  <thead className="bg-[#f8f9fa] text-[#424656] uppercase border-b border-[#c2c6d8]">
                    <tr>
                      <th className="px-4 py-2.5 font-bold">이름</th>
                      <th className="px-4 py-2.5 font-bold">이메일</th>
                      <th className="px-4 py-2.5 font-bold">권한</th>
                      <th className="px-4 py-2.5 font-bold">상태</th>
                      <th className="px-4 py-2.5 font-bold">가입일</th>
                      <th className="px-4 py-2.5 font-bold text-right">작업</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#e1e3e4]">
                    {users.map((u) => (
                      <tr key={u.id}>
                        <td className="px-4 py-2.5 font-bold text-[#191c1d]">{u.name}</td>
                        <td className="px-4 py-2.5 text-[#424656]">{u.email}</td>
                        <td className="px-4 py-2.5">
                          <span className={`px-2 py-0.5 rounded font-bold ${u.role === 'admin' ? 'bg-[#d9dff5] text-[#3552af]' : 'bg-[#e1e3e4] text-[#424656]'}`}>
                            {u.role === 'admin' ? '관리자' : '일반 사용자'}
                          </span>
                        </td>
                        <td className="px-4 py-2.5">
                          <span className={`px-2 py-0.5 rounded-full font-bold ${
                            u.status === 'approved' ? 'bg-[#dcfce7] text-[#166534]' :
                            u.status === 'pending' ? 'bg-[#fef3c7] text-[#b45309]' : 'bg-[#ffdad6] text-[#93000a]'
                          }`}>
                            {u.status === 'approved' ? '승인됨' : u.status === 'pending' ? '대기중' : '거절됨'}
                          </span>
                        </td>
                        <td className="px-4 py-2.5 font-mono text-[#424656]">{u.createdAt.slice(0, 10)}</td>
                        <td className="px-4 py-2.5 text-right whitespace-nowrap space-x-2.5">
                          <button
                            onClick={() => openResetUserPassword(u)}
                            className="text-[#004ecb] hover:underline font-bold"
                          >
                            비밀번호 초기화
                          </button>
                          {u.email !== MASTER_ADMIN_EMAIL && (
                            <>
                              <button
                                onClick={() => setEditingUser(u)}
                                className="text-[#424656] hover:text-[#004ecb] font-bold"
                              >
                                수정
                              </button>
                              {u.id !== currentUser?.id && (
                                <button
                                  onClick={() => handleDeleteUser(u)}
                                  className="text-[#ba1a1a] hover:underline font-bold"
                                >
                                  삭제
                                </button>
                              )}
                            </>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </>
      )}

      {activeTab === 'resets' && (
        <div className="bg-white border border-[#c2c6d8] rounded-xl shadow-xs overflow-hidden">
          <div className="p-4 bg-[#f8f9fa] border-b border-[#c2c6d8]">
            <h2 className="font-bold text-sm text-[#191c1d]">비밀번호 재설정 요청 큐</h2>
          </div>
          {resetsLoading ? (
            <div className="p-4 text-xs text-[#424656]">불러오는 중...</div>
          ) : resets.length === 0 ? (
            <div className="p-4 text-xs text-[#424656]">접수된 재설정 요청이 없습니다.</div>
          ) : (
            <div className="divide-y divide-[#e1e3e4]">
              {resets.map((r) => (
                <div key={r.id} className="p-4 flex justify-between items-center text-xs">
                  <div>
                    <div className="font-bold text-[#191c1d]">{r.userName}</div>
                    <div className="text-[#424656]">{r.email} • 요청일: {r.createdAt.slice(0, 10)}</div>
                  </div>
                  {r.status === 'pending' ? (
                    <button onClick={() => openResolveRequest(r)} className="bg-[#004ecb] text-white px-3 py-1.5 rounded-lg font-bold hover:bg-[#0064ff]">
                      비밀번호 설정
                    </button>
                  ) : (
                    <span className="bg-[#dcfce7] text-[#166534] px-2.5 py-0.5 rounded-full font-bold">처리완료</span>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {activeTab === 'audit' && (
        <div className="bg-white border border-[#c2c6d8] rounded-xl shadow-xs overflow-hidden">
          <div className="p-4 bg-[#f8f9fa] border-b border-[#c2c6d8]">
            <h2 className="font-bold text-sm text-[#191c1d]">감사 로그 (최근 200건)</h2>
          </div>
          {logsLoading ? (
            <div className="p-4 text-xs text-[#424656]">불러오는 중...</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#f8f9fa] text-[#424656] uppercase border-b border-[#c2c6d8]">
                  <tr>
                    <th className="px-4 py-2.5 font-bold">일시</th>
                    <th className="px-4 py-2.5 font-bold">사용자</th>
                    <th className="px-4 py-2.5 font-bold">액션</th>
                    <th className="px-4 py-2.5 font-bold">대상</th>
                    <th className="px-4 py-2.5 font-bold">상세</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#e1e3e4]">
                  {logs.map((log) => (
                    <tr key={log.id}>
                      <td className="px-4 py-2.5 font-mono text-[#424656] whitespace-nowrap">{log.createdAt.replace('T', ' ').slice(0, 19)}</td>
                      <td className="px-4 py-2.5 font-bold text-[#191c1d] whitespace-nowrap">{log.userName}</td>
                      <td className="px-4 py-2.5 font-mono text-[#004ecb] whitespace-nowrap">{log.action}</td>
                      <td className="px-4 py-2.5 text-[#424656] whitespace-nowrap">{log.entityType}{log.entityId ? ` #${log.entityId}` : ''}</td>
                      <td className="px-4 py-2.5 text-[#424656]">{log.detail}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {passwordTarget && (
        <SetPasswordModal
          target={passwordTarget}
          onClose={() => setPasswordTarget(null)}
        />
      )}

      {editingUser && (
        <EditUserModal
          target={editingUser}
          onSave={handleUpdateUser}
          onClose={() => setEditingUser(null)}
        />
      )}

      {showCreateUser && (
        <CreateUserModal
          onClose={() => setShowCreateUser(false)}
          onCreate={async (name, email, password) => {
            const created = await apiFetch<AdminUser>(API_ENDPOINTS.ADMIN.CREATE_USER, {
              method: 'POST',
              body: JSON.stringify({ name, email, password })
            });
            setUsers((prev) => [created, ...prev]);
          }}
        />
      )}
    </div>
  );
};
