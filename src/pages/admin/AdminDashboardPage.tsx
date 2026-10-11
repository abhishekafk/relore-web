import { useState, useEffect, useMemo } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  Shield,
  Users,
  Video,
  PauseCircle,
  PlayCircle,
  RefreshCw,
  LogOut,
  ArrowLeft,
  ExternalLink,
  Search,
  CheckCircle2,
  X,
  Loader2,
  Sparkles,
  IndianRupee,
} from 'lucide-react';
import { adminApi, type AdminUser, type AdminOverviewResponse, type AdminUserReel } from '../../api/adminClient';
import { Wordmark } from '../../components/ui/Wordmark';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';

function InstagramIcon({ className = 'w-3.5 h-3.5' }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect width="20" height="20" x="2" y="2" rx="5" ry="5"/>
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/>
      <line x1="17.5" x2="17.51" y1="6.5" y2="6.5"/>
    </svg>
  );
}

export function AdminDashboardPage() {
  const navigate = useNavigate();
  const [data, setData] = useState<AdminOverviewResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'paused'>('all');
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Selected user for inspecting reels
  const [selectedUser, setSelectedUser] = useState<AdminUser | null>(null);
  const [userReels, setUserReels] = useState<AdminUserReel[]>([]);
  const [isLoadingReels, setIsLoadingReels] = useState(false);

  // Check auth
  useEffect(() => {
    if (!adminApi.isAuthenticated()) {
      navigate('/admin-login', { replace: true });
    }
  }, [navigate]);

  const fetchOverview = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const res = await adminApi.getOverview();
      setData(res);
    } catch (err: any) {
      setError(err?.message || 'Failed to load control center data.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchOverview();
  }, []);

  // Auto-dismiss toast
  useEffect(() => {
    if (toastMessage) {
      const timer = setTimeout(() => setToastMessage(null), 3500);
      return () => clearTimeout(timer);
    }
  }, [toastMessage]);

  const handleLogout = () => {
    adminApi.clearToken();
    navigate('/admin-login', { replace: true });
  };

  // Toggle AI access for a user
  const handleToggleAi = async (user: AdminUser) => {
    const newPaused = !user.ai_paused;
    try {
      await adminApi.toggleAi(user.id, newPaused);
      // Update locally
      setData((prev) => {
        if (!prev) return prev;
        return {
          ...prev,
          users: prev.users.map((u) => (u.id === user.id ? { ...u, ai_paused: newPaused } : u)),
          metrics: {
            ...prev.metrics,
            paused_users: prev.metrics.paused_users + (newPaused ? 1 : -1),
          },
        };
      });
      setToastMessage(
        newPaused
          ? `AI access paused for ${user.display_name} (${user.email})`
          : `AI access resumed for ${user.display_name} ✦`
      );
    } catch (err: any) {
      alert(`Error toggling AI access: ${err?.message}`);
    }
  };

  // Inspect user reels
  const handleInspectUser = async (user: AdminUser) => {
    setSelectedUser(user);
    setIsLoadingReels(true);
    try {
      const res = await adminApi.getUserReels(user.id);
      setUserReels(res.reels);
    } catch (err: any) {
      alert(`Failed to load reels: ${err?.message}`);
    } finally {
      setIsLoadingReels(false);
    }
  };

  // Filter users
  const filteredUsers = useMemo(() => {
    if (!data?.users) return [];
    return data.users.filter((user) => {
      // Status filter
      if (statusFilter === 'active' && user.ai_paused) return false;
      if (statusFilter === 'paused' && !user.ai_paused) return false;

      // Text search
      if (!searchQuery.trim()) return true;
      const q = searchQuery.toLowerCase().trim();
      const matchName = user.display_name?.toLowerCase().includes(q);
      const matchEmail = user.email?.toLowerCase().includes(q);
      const matchIg = user.instagram_accounts.some((ig) =>
        ig.instagram_username?.toLowerCase().includes(q)
      );
      const matchId = user.id.toLowerCase().includes(q);
      return matchName || matchEmail || matchIg || matchId;
    });
  }, [data?.users, searchQuery, statusFilter]);

  return (
    <div className="min-h-screen bg-canvas text-ink pb-24">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 bg-ink text-white px-5 py-3 rounded-2xl border-2 border-white sticker-shadow flex items-center gap-2.5 text-sm font-bold animate-in fade-in slide-in-from-bottom duration-200">
          <Sparkles className="w-4 h-4 text-primary-yellow" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Top Header */}
      <header className="sticky top-0 z-30 bg-canvas/95 backdrop-blur-md border-b-2 border-ink px-4 sm:px-8 py-3.5">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <Link to="/" className="inline-flex items-center gap-1.5 focus-ring rounded-lg">
              <Wordmark size="md" />
            </Link>
            <span className="hidden sm:inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#FFEAA7] border border-ink text-xs font-bold text-ink">
              <Shield className="w-3.5 h-3.5 text-accent" />
              <span>Control Center</span>
            </span>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <span className="hidden md:inline-block text-xs font-bold text-ink-muted">
              Admin: <strong className="text-ink">@abhiwouldmakeit</strong>
            </span>

            <Link
              to="/"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-ink bg-white text-xs font-bold text-ink hover:bg-canvas transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Back to App</span>
            </Link>

            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-ink bg-white hover:bg-[#FFF0ED] text-xs font-bold text-[#B91C1C] transition-colors cursor-pointer"
              title="Sign out"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Sign out</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Container */}
      <main className="max-w-7xl mx-auto px-4 sm:px-8 py-6 space-y-6">
        {/* Metric Cards Row */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-3 sm:gap-4">
          {/* Total Users */}
          <div className="bg-white border-2 border-ink rounded-2xl p-4 sm:p-5 sticker-shadow">
            <div className="flex items-center justify-between text-ink-muted mb-2">
              <span className="text-xs font-bold uppercase tracking-wider">Total Users</span>
              <Users className="w-4 h-4 text-accent" />
            </div>
            <div className="font-fraunces text-2xl sm:text-3xl font-bold text-ink">
              {data?.metrics.total_users ?? 0}
            </div>
            <p className="text-[11px] text-ink-muted mt-1">Registered Google accounts</p>
          </div>

          {/* Linked Instagrams */}
          <div className="bg-white border-2 border-ink rounded-2xl p-4 sm:p-5 sticker-shadow">
            <div className="flex items-center justify-between text-ink-muted mb-2">
              <span className="text-xs font-bold uppercase tracking-wider">Linked IG</span>
              <InstagramIcon className="w-4 h-4 text-[#E1306C]" />
            </div>
            <div className="font-fraunces text-2xl sm:text-3xl font-bold text-ink">
              {data?.metrics.total_instagrams ?? 0}
            </div>
            <p className="text-[11px] text-ink-muted mt-1">Active Instagram link handles</p>
          </div>

          {/* Total Saves */}
          <div className="bg-white border-2 border-ink rounded-2xl p-4 sm:p-5 sticker-shadow">
            <div className="flex items-center justify-between text-ink-muted mb-2">
              <span className="text-xs font-bold uppercase tracking-wider">Total Reels</span>
              <Video className="w-4 h-4 text-[#0284C7]" />
            </div>
            <div className="font-fraunces text-2xl sm:text-3xl font-bold text-ink">
              {data?.metrics.total_reels ?? 0}
            </div>
            <p className="text-[11px] text-ink-muted mt-1">Ingested knowledge reels</p>
          </div>

          {/* Total Gemini Spend */}
          <div className="bg-white border-2 border-ink rounded-2xl p-4 sm:p-5 sticker-shadow col-span-2 sm:col-span-1">
            <div className="flex items-center justify-between text-ink-muted mb-2">
              <span className="text-xs font-bold uppercase tracking-wider">Gemini Spend</span>
              <IndianRupee className="w-4 h-4 text-[#16A34A]" />
            </div>
            <div className="font-fraunces text-2xl sm:text-3xl font-bold text-ink">
              ₹{(data?.metrics.total_gemini_spend_inr ?? 0).toFixed(2)}
            </div>
            <p className="text-[11px] text-ink-muted mt-1">
              ${(data?.metrics.total_gemini_spend_usd ?? 0).toFixed(4)} USD total
            </p>
          </div>

          {/* AI Paused */}
          <div className="bg-white border-2 border-ink rounded-2xl p-4 sm:p-5 sticker-shadow">
            <div className="flex items-center justify-between text-ink-muted mb-2">
              <span className="text-xs font-bold uppercase tracking-wider">AI Paused</span>
              <PauseCircle className="w-4 h-4 text-[#D97706]" />
            </div>
            <div className="font-fraunces text-2xl sm:text-3xl font-bold text-ink">
              {data?.metrics.paused_users ?? 0}
            </div>
            <p className="text-[11px] text-ink-muted mt-1">Users restricted from AI</p>
          </div>
        </div>

        {/* Toolbar: Search, Filter, Refresh */}
        <div className="bg-white border-2 border-ink rounded-2xl p-4 sticker-shadow flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
          {/* Search Input */}
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-ink-muted absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              placeholder="Filter by name, email, or @instagram..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-4 py-2 bg-canvas border border-ink rounded-xl text-xs font-sans text-ink placeholder:text-ink-faint focus:outline-none focus:ring-2 focus:ring-accent"
            />
          </div>

          {/* Status Filter Tabs & Refresh */}
          <div className="flex items-center gap-2 flex-wrap justify-between md:justify-end">
            <div className="flex items-center bg-canvas border border-ink rounded-xl p-0.5 text-xs font-bold">
              <button
                type="button"
                onClick={() => setStatusFilter('all')}
                className={`px-3 py-1.5 rounded-lg transition-colors cursor-pointer ${
                  statusFilter === 'all' ? 'bg-ink text-white' : 'text-ink hover:text-accent'
                }`}
              >
                All ({data?.users.length ?? 0})
              </button>
              <button
                type="button"
                onClick={() => setStatusFilter('active')}
                className={`px-3 py-1.5 rounded-lg transition-colors cursor-pointer ${
                  statusFilter === 'active' ? 'bg-ink text-white' : 'text-ink hover:text-accent'
                }`}
              >
                Active ({(data?.users.length ?? 0) - (data?.metrics.paused_users ?? 0)})
              </button>
              <button
                type="button"
                onClick={() => setStatusFilter('paused')}
                className={`px-3 py-1.5 rounded-lg transition-colors cursor-pointer ${
                  statusFilter === 'paused' ? 'bg-ink text-white' : 'text-ink hover:text-accent'
                }`}
              >
                Paused ({data?.metrics.paused_users ?? 0})
              </button>
            </div>

            <Button
              variant="secondary"
              size="sm"
              onClick={fetchOverview}
              disabled={isLoading}
              leftIcon={<RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />}
            >
              Refresh
            </Button>
          </div>
        </div>

        {/* Users Table */}
        <div className="bg-white border-2 border-ink rounded-[28px] overflow-hidden sticker-shadow">
          <div className="px-6 py-4 border-b-2 border-ink flex items-center justify-between">
            <div>
              <h2 className="font-fraunces text-xl font-bold text-ink">User Directory</h2>
              <p className="text-xs text-ink-muted">
                Showing {filteredUsers.length} user{filteredUsers.length === 1 ? '' : 's'}
              </p>
            </div>
          </div>

          {isLoading && !data && (
            <div className="py-16 text-center space-y-3">
              <Loader2 className="w-8 h-8 text-accent animate-spin mx-auto" />
              <p className="text-xs text-ink-muted font-bold">Loading users...</p>
            </div>
          )}

          {error && (
            <div className="p-8 text-center space-y-3">
              <p className="text-sm font-bold text-[#B91C1C]">{error}</p>
              <Button variant="secondary" size="sm" onClick={fetchOverview}>
                Try again
              </Button>
            </div>
          )}

          {!isLoading && filteredUsers.length === 0 && (
            <div className="py-16 text-center space-y-2">
              <p className="text-sm font-bold text-ink">No users found</p>
              <p className="text-xs text-ink-muted">Try clearing your search query or filters.</p>
            </div>
          )}

          {!isLoading && filteredUsers.length > 0 && (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-ink/20 bg-canvas/60 text-[11px] font-bold uppercase tracking-wider text-ink-muted">
                    <th className="px-6 py-3">User & Email</th>
                    <th className="px-4 py-3">Linked Instagram</th>
                    <th className="px-4 py-3 text-center">Reels Saved</th>
                    <th className="px-4 py-3 text-center">Gemini Spend</th>
                    <th className="px-4 py-3">Last Active</th>
                    <th className="px-4 py-3">AI Access</th>
                    <th className="px-6 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-ink/10 text-xs font-sans">
                  {filteredUsers.map((user) => (
                    <tr key={user.id} className="hover:bg-canvas/40 transition-colors">
                      {/* Name & Email */}
                      <td className="px-6 py-4">
                        <div className="font-bold text-sm text-ink">{user.display_name}</div>
                        <div className="text-ink-muted">{user.email}</div>
                        <div className="text-[10px] text-ink-faint font-mono mt-0.5">
                          ID: {user.id.substring(0, 13)}...
                        </div>
                      </td>

                      {/* Instagram Accounts */}
                      <td className="px-4 py-4">
                        {user.instagram_accounts.length > 0 ? (
                          <div className="space-y-1">
                            {user.instagram_accounts.map((ig) => (
                              <div
                                key={ig.id}
                                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#FFF0ED] border border-ink text-xs font-bold text-ink"
                              >
                                <InstagramIcon className="w-3 h-3 text-[#E1306C]" />
                                <span>@{ig.instagram_username}</span>
                              </div>
                            ))}
                          </div>
                        ) : (
                          <span className="text-ink-faint italic">No IG linked yet</span>
                        )}
                      </td>

                      {/* Reels Count */}
                      <td className="px-4 py-4 text-center">
                        <button
                          type="button"
                          onClick={() => handleInspectUser(user)}
                          className="font-fraunces font-bold text-base text-accent hover:underline cursor-pointer"
                        >
                          {user.reels_count}
                        </button>
                      </td>

                      {/* Gemini Spend */}
                      <td className="px-4 py-4 text-center">
                        <div className="inline-flex items-center gap-0.5 px-2.5 py-1 rounded-full bg-[#E8F5E9] border border-[#2E7D32] text-xs font-bold text-[#1B5E20]">
                          <span>₹{(Number(user.gemini_spend_inr) || 0).toFixed(2)}</span>
                        </div>
                        <div className="text-[10px] text-ink-muted mt-0.5">
                          ${(Number(user.gemini_spend_usd) || 0).toFixed(4)}
                        </div>
                      </td>

                      {/* Activity */}
                      <td className="px-4 py-4 text-ink-muted">
                        <div>
                          {user.last_active_at
                            ? new Date(user.last_active_at).toLocaleDateString()
                            : 'Never'}
                        </div>
                        <div className="text-[10px] text-ink-faint">
                          Joined {new Date(user.created_at).toLocaleDateString()}
                        </div>
                      </td>

                      {/* AI Access Status */}
                      <td className="px-4 py-4">
                        {user.ai_paused ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#FFF3CD] border border-ink text-xs font-bold text-[#856404]">
                            <PauseCircle className="w-3 h-3" />
                            <span>Paused</span>
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#D1E7DD] border border-ink text-xs font-bold text-[#0F5132]">
                            <CheckCircle2 className="w-3 h-3" />
                            <span>Active ✦</span>
                          </span>
                        )}
                      </td>

                      {/* Actions */}
                      <td className="px-6 py-4 text-right">
                        <div className="inline-flex items-center gap-2">
                          {/* Toggle AI Button */}
                          <button
                            type="button"
                            onClick={() => handleToggleAi(user)}
                            className={`px-3 py-1.5 rounded-xl border-2 border-ink text-xs font-bold transition-all cursor-pointer focus-ring active-press ${
                              user.ai_paused
                                ? 'bg-primary-yellow hover:bg-[#fed255] text-ink sticker-shadow'
                                : 'bg-[#FFF0ED] hover:bg-[#FFE0D8] text-[#B91C1C]'
                            }`}
                          >
                            {user.ai_paused ? (
                              <span className="flex items-center gap-1">
                                <PlayCircle className="w-3.5 h-3.5" />
                                <span>Resume AI</span>
                              </span>
                            ) : (
                              <span className="flex items-center gap-1">
                                <PauseCircle className="w-3.5 h-3.5" />
                                <span>Pause AI</span>
                              </span>
                            )}
                          </button>

                          {/* View Reels Button */}
                          <button
                            type="button"
                            onClick={() => handleInspectUser(user)}
                            className="px-3 py-1.5 rounded-xl border border-ink bg-white hover:bg-canvas text-xs font-bold text-ink transition-colors cursor-pointer"
                          >
                            View Saves
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </main>

      {/* User Reels Drawer Modal */}
      {selectedUser && (
        <>
          <div
            className="fixed inset-0 z-40 bg-ink/40 backdrop-blur-xs transition-opacity duration-200"
            onClick={() => setSelectedUser(null)}
            aria-hidden="true"
          />

          <div
            className="fixed z-50 inset-y-0 right-0 w-full sm:max-w-xl bg-canvas border-l-2 border-ink shadow-2xl flex flex-col justify-between overflow-hidden animate-in slide-in-from-right duration-200"
            role="dialog"
            aria-modal="true"
            aria-label={`Saves for ${selectedUser.display_name}`}
          >
            {/* Header */}
            <div className="px-6 py-4 border-b-2 border-ink flex items-center justify-between bg-white shrink-0">
              <div>
                <h3 className="font-fraunces font-bold text-lg text-ink">
                  {selectedUser.display_name}’s Saves
                </h3>
                <div className="flex items-center gap-2 mt-0.5 flex-wrap">
                  <p className="text-xs text-ink-muted">
                    {selectedUser.email} · {userReels.length} reel{userReels.length === 1 ? '' : 's'}
                  </p>
                  <span className="text-ink-muted">•</span>
                  <span className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full bg-[#E8F5E9] border border-[#2E7D32] text-[11px] font-bold text-[#1B5E20]">
                    <span>Spend: ₹{(Number(selectedUser.gemini_spend_inr) || 0).toFixed(2)}</span>
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setSelectedUser(null)}
                aria-label="Close panel"
                className="p-1.5 rounded-full hover:bg-black/5 text-ink cursor-pointer focus-ring"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Content Body */}
            <div className="flex-1 overflow-y-auto p-6 space-y-4">
              {isLoadingReels && (
                <div className="py-12 text-center space-y-2">
                  <Loader2 className="w-6 h-6 text-accent animate-spin mx-auto" />
                  <p className="text-xs font-bold text-ink-muted">Fetching saves...</p>
                </div>
              )}

              {!isLoadingReels && userReels.length === 0 && (
                <div className="py-12 text-center space-y-2">
                  <p className="text-sm font-bold text-ink">No saved reels yet</p>
                  <p className="text-xs text-ink-muted">This user has not saved any reels.</p>
                </div>
              )}

              {!isLoadingReels &&
                userReels.map((reel) => (
                  <div
                    key={reel.reel_id}
                    className="bg-white border-2 border-ink rounded-2xl p-4 sticker-shadow flex gap-3 items-start"
                  >
                    {/* Thumbnail */}
                    <div className="w-16 h-20 rounded-xl bg-canvas border border-ink overflow-hidden shrink-0">
                      {reel.thumbnail_url ? (
                        <img
                          src={reel.thumbnail_url}
                          alt={reel.title || 'Reel thumbnail'}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-xs text-ink-muted font-bold">
                          ✦
                        </div>
                      )}
                    </div>

                    {/* Details */}
                    <div className="flex-1 min-w-0 space-y-1">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <Badge
                          variant={
                            reel.status === 'ready'
                              ? 'accent'
                              : reel.status === 'failed'
                              ? 'default'
                              : 'dark'
                          }
                        >
                          {reel.status}
                        </Badge>
                        {reel.category && (
                          <span className="text-[10px] uppercase font-bold text-ink-muted">
                            {reel.category}
                          </span>
                        )}
                      </div>

                      <h4 className="font-bold text-xs text-ink line-clamp-2">
                        {reel.title || 'Untitled save'}
                      </h4>

                      <div className="flex items-center justify-between text-[11px] text-ink-muted pt-1">
                        <span>{new Date(reel.saved_at).toLocaleDateString()}</span>
                        <a
                          href={reel.permalink}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-accent font-bold hover:underline"
                        >
                          <span>Instagram</span>
                          <ExternalLink className="w-2.5 h-2.5" />
                        </a>
                      </div>
                    </div>
                  </div>
                ))}
            </div>

            {/* Footer */}
            <div className="p-4 border-t-2 border-ink bg-white shrink-0 flex justify-between items-center">
              <span className="text-xs text-ink-muted font-bold">
                AI Status:{' '}
                <strong className={selectedUser.ai_paused ? 'text-[#B91C1C]' : 'text-[#0F5132]'}>
                  {selectedUser.ai_paused ? 'PAUSED' : 'ACTIVE'}
                </strong>
              </span>

              <Button
                variant={selectedUser.ai_paused ? 'primary' : 'secondary'}
                size="sm"
                onClick={() => handleToggleAi(selectedUser)}
              >
                {selectedUser.ai_paused ? 'Resume AI Access' : 'Pause AI Access'}
              </Button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
