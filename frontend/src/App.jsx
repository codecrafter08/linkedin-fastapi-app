import { useState, useEffect } from "react";
import { Linkedin, Loader2, User, Mail, ShieldCheck, Briefcase, Award, AlertTriangle, Calendar, BookOpen } from "lucide-react";

function App() {
  const API_BASE = import.meta.env.VITE_API_BASE_URL || "http://localhost:8000";
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    // Check for data or error in URL params
    const params = new URLSearchParams(window.location.search);
    const dataParam = params.get("data");
    const errorParam = params.get("error");
    const errorDesc = params.get("error_description");

    if (dataParam) {
      try {
        const decoded = JSON.parse(decodeURIComponent(dataParam));
        setProfile(decoded);
        // Clean URL
        window.history.replaceState({}, document.title, window.location.pathname);
      } catch (e) {
        console.error("Failed to parse profile data", e);
        setError("Failed to process login data.");
      }
    } else if (errorParam) {
      setError(errorDesc || "Login failed. Please try again.");
      window.history.replaceState({}, document.title, window.location.pathname);
    }
  }, []);

  const login = (mode = "standard") => {
    // Modes: 'standard' (OIDC), 'lite', 'basic', 'full', 'combined'
    window.location.href = `${API_BASE}/linkedin/login?scope_mode=${mode}`;
  };

  const logout = () => {
    setProfile(null);
    window.history.replaceState({}, document.title, window.location.pathname);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 text-white flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        
        <div className="bg-slate-800/50 backdrop-blur-xl rounded-2xl border border-white/10 shadow-2xl overflow-hidden">
          
          {/* Header */}
          <div className="p-6 text-center border-b border-white/5">
            <div className="w-16 h-16 bg-[#0077b5] rounded-xl flex items-center justify-center mx-auto shadow-lg mb-4 rotate-3 hover:rotate-6 transition-transform">
              <Linkedin size={32} className="text-white" />
            </div>
            <h1 className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-cyan-300">
              LinkedIn Connect
            </h1>
            <p className="text-slate-400 text-sm mt-2">FastAPI + React OAuth Integration</p>
          </div>

          <div className="p-6">
            {!profile ? (
              <div className="space-y-4">
                <div className="p-4 bg-blue-500/10 rounded-lg border border-blue-500/20 text-center">
                  <p className="text-blue-200 text-sm mb-3">Sign in to access your profile data securely.</p>
                  
                  <div className="grid grid-cols-1 gap-3">
                    <button
                      onClick={() => login("standard")}
                      className="w-full py-2.5 px-4 bg-[#0077b5] hover:bg-[#006097] text-white font-semibold rounded-lg transition-all flex items-center justify-center gap-2 shadow-lg hover:shadow-blue-500/25 active:scale-95"
                    >
                      <Linkedin size={18} />
                      Sign in with LinkedIn (Standard)
                    </button>
                    
                    <p className="text-xs text-slate-500 text-center pt-2">- OR TEST SPECIFIC SCOPES -</p>
                    
                    <button
                      onClick={() => login("lite")}
                      className="w-full py-2 px-4 bg-slate-700 hover:bg-slate-600 text-white text-sm font-medium rounded-lg transition-colors border border-slate-600"
                    >
                      Test 'r_liteprofile' (Legacy)
                    </button>
                    <button
                      onClick={() => login("basic")}
                      className="w-full py-2 px-4 bg-slate-700 hover:bg-slate-600 text-white text-sm font-medium rounded-lg transition-colors border border-slate-600"
                    >
                      Test 'r_basicprofile' (Legacy)
                    </button>
                    <button
                      onClick={() => login("full")}
                      className="w-full py-2 px-4 bg-slate-700 hover:bg-slate-600 text-white text-sm font-medium rounded-lg transition-colors border border-slate-600"
                    >
                      Test 'r_fullprofile' (Legacy)
                    </button>
                     <button
                      onClick={() => login("combined")}
                      className="w-full py-2 px-4 bg-purple-900/50 hover:bg-purple-800/50 text-purple-200 text-sm font-medium rounded-lg transition-colors border border-purple-500/30"
                    >
                      Test ALL Scopes (Combined, Legacy)
                    </button>
                  </div>
                </div>
                
                <div className="flex items-center gap-3 text-xs text-slate-500 justify-center">
                  <ShieldCheck size={12} />
                  <span>Secure OAuth 2.0 Flow</span>
                </div>
              </div>
            ) : (
            <div className="space-y-6 animate-in fade-in zoom-in duration-300">
              <div className="text-center">
                {profile.picture ? (
                   <img 
                    src={profile.picture} 
                    alt={profile.name} 
                    className="w-24 h-24 rounded-full mx-auto border-4 border-white/20 shadow-xl"
                  />
                ) : (
                  <div className="w-24 h-24 rounded-full mx-auto bg-slate-700 flex items-center justify-center border-4 border-white/10">
                    <User size={40} className="text-slate-400" />
                  </div>
                )}
                <h2 className="mt-4 text-xl font-bold">{profile.name}</h2>
                {(profile.headline?.localized?.['en_US'] || profile.localizedHeadline) && (
                  <p className="text-slate-400 text-xs mt-1 px-4 text-center">
                    {profile.headline?.localized?.['en_US'] || profile.localizedHeadline}
                  </p>
                )}
                {profile.email_verified && (
                  <p className="text-blue-300 text-sm flex items-center justify-center gap-1">
                    <ShieldCheck size={14} /> Verified User
                  </p>
                )}
              </div>

              <div className="space-y-3">
                {profile?._meta?.legacy_required_for_extras &&
                  !profile?._meta?.legacy_enabled &&
                  !profile?.positions?.elements?.length &&
                  !profile?.skills?.length &&
                  !profile?.educations?.elements?.length && (
                    <div className="p-3 bg-amber-500/10 rounded-lg border border-amber-500/30 text-amber-200 text-xs flex gap-2">
                      <AlertTriangle size={16} className="mt-0.5" />
                      <div>
                        <p className="font-semibold">Skills/Experience require LinkedIn partner access.</p>
                        <p className="text-amber-200/80">
                          Your app is using OIDC scopes only. Legacy profile scopes are disabled, so extra fields
                          (positions, skills, education) won’t be returned.
                        </p>
                      </div>
                    </div>
                  )}

                {profile?._meta && (
                  <div className="p-3 bg-slate-900/40 rounded-lg border border-white/10 text-xs">
                    <p className="text-slate-400 uppercase font-semibold mb-1">Session Info</p>
                    <div className="flex items-center justify-between">
                      <span className="text-slate-400">Scope mode</span>
                      <span className="text-slate-200">{profile._meta.scope_mode}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-slate-400">Legacy scopes</span>
                      <span className={profile._meta.legacy_enabled ? "text-emerald-300" : "text-amber-300"}>
                        {profile._meta.legacy_enabled ? "Enabled" : "Disabled"}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-slate-400">Scopes used</span>
                      <span className="text-slate-200">{profile._meta.scopes_used}</span>
                    </div>
                    {profile._meta.note && (
                      <p className="text-amber-200/80 mt-2">{profile._meta.note}</p>
                    )}
                  </div>
                )}
                
                <div className="p-3 bg-white/5 rounded-lg flex items-center gap-3 border border-white/5 hover:bg-white/10 transition-colors">
                  <Mail size={18} className="text-slate-400" />
                  <div className="flex-1 min-w-0">
                    <p className="text-xs text-slate-500 uppercase font-semibold">Email</p>
                    <p className="text-sm truncate">{profile.email}</p>
                  </div>
                </div>
                
                <div className="p-3 bg-white/5 rounded-lg flex items-center gap-3 border border-white/5 hover:bg-white/10 transition-colors">
                  <User size={18} className="text-slate-400" />
                  <div className="flex-1 min-w-0">
                    <p className="text-xs text-slate-500 uppercase font-semibold">LinkedIn ID</p>
                    <p className="text-sm truncate font-mono text-slate-300">{profile.sub || profile.id}</p>
                    {profile.vanityName && <p className="text-xs text-slate-500">@{profile.vanityName}</p>}
                  </div>
                </div>

                {/* Experience Section */}
                {profile.positions?.elements?.length > 0 && (
                  <div className="pt-2 space-y-2">
                    <h3 className="text-xs font-semibold text-slate-400 uppercase flex items-center gap-2">
                      <Briefcase size={14} /> Experience
                    </h3>
                    <div className="space-y-2">
                      {profile.positions.elements.map((pos, i) => (
                        <div key={i} className="p-3 bg-white/5 rounded-lg border border-white/5 hover:bg-white/10 transition-colors">
                            <p className="font-medium text-sm">{pos.title}</p>
                            <p className="text-xs text-slate-400">{pos.companyName}</p>
                            <div className="flex items-center gap-1 mt-1 text-[10px] text-slate-500">
                                <Calendar size={10} />
                                <span>{pos.timePeriod?.startDate?.year} - {pos.timePeriod?.endDate?.year || 'Present'}</span>
                            </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Skills Section */}
                {profile.skills?.length > 0 && (
                  <div className="pt-2 space-y-2">
                    <h3 className="text-xs font-semibold text-slate-400 uppercase flex items-center gap-2">
                      <Award size={14} /> Skills
                    </h3>
                    <div className="flex flex-wrap gap-2">
                      {profile.skills.map((skill, i) => (
                        <span key={i} className="px-2 py-1 bg-blue-500/20 text-blue-200 text-xs rounded-md border border-blue-500/30">
                          {skill}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {/* Education Section */}
                {profile.educations?.elements?.length > 0 && (
                  <div className="pt-2 space-y-2">
                    <h3 className="text-xs font-semibold text-slate-400 uppercase flex items-center gap-2">
                      <BookOpen size={14} /> Education
                    </h3>
                    <div className="space-y-2">
                      {profile.educations.elements.map((edu, i) => (
                        <div key={i} className="p-3 bg-white/5 rounded-lg border border-white/5 hover:bg-white/10 transition-colors">
                            <p className="font-medium text-sm">{edu.schoolName}</p>
                            <p className="text-xs text-slate-400">{edu.degreeName} {edu.fieldOfStudyName && `- ${edu.fieldOfStudyName}`}</p>
                            <div className="flex items-center gap-1 mt-1 text-[10px] text-slate-500">
                                <Calendar size={10} />
                                <span>{edu.startMonthYear?.year} - {edu.endMonthYear?.year || 'Present'}</span>
                            </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

              </div>

              <button
                onClick={logout}
                className="w-full py-2 px-4 bg-slate-700 hover:bg-slate-600 text-white text-sm font-medium rounded-lg transition-colors"
              >
                Sign Out
              </button>
              
              <div className="text-center">
                 <p className="text-xs text-slate-500 mt-4">Raw JSON Data</p>
                 <pre className="mt-2 p-2 bg-black/30 rounded text-xs text-left overflow-auto max-h-32 text-green-400 font-mono">
                   {JSON.stringify(profile, null, 2)}
                 </pre>
              </div>
            </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;
