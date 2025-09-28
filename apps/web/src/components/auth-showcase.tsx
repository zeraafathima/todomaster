import { useSession } from "../utils/auth-client";
import { Button } from "@repo/ui/button";
import { authClient } from "../utils/auth-client";
import { LogOut, User } from "lucide-react";

export const AuthShowcase = () => {
  const { data: session, isInitialPending } = useSession();

  const signOut = async () => {
    await authClient.signOut();
    window.location.href = "/login";
  };

  if (isInitialPending) {
    return (
      <div className="flex items-center gap-3 p-3 rounded-xl bg-white/5 backdrop-blur-sm border border-white/10">
        <div className="w-8 h-8 border-2 border-purple-500 border-t-transparent rounded-full animate-spin"></div>
        <span className="text-slate-300">Loading...</span>
      </div>
    );
  }

  if (session?.user) {
    return (
      <div className="flex items-center gap-3 p-3 rounded-xl bg-white/5 backdrop-blur-sm border border-white/10 shadow-lg hover:bg-white/10 transition-all">
        <div className="flex items-center gap-3">
          <div className="relative">
            {session.user.image ? (
              <img
                src={session.user.image}
                alt="User avatar"
                className="w-10 h-10 rounded-full border-2 border-purple-400 shadow-md"
              />
            ) : (
              <div className="w-10 h-10 rounded-full bg-gradient-to-r from-purple-500 to-blue-500 flex items-center justify-center border-2 border-purple-400 shadow-md">
                <User className="w-5 h-5 text-white" />
              </div>
            )}
            <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-green-400 rounded-full border-2 border-slate-900"></div>
          </div>
          <div className="hidden sm:block">
            <p className="text-sm font-medium text-white">
              {session.user.name || "User"}
            </p>
            <p className="text-xs text-slate-300 truncate max-w-[150px]">
              {session.user.email}
            </p>
          </div>
        </div>
        
        <Button
          onClick={signOut}
          size="sm"
          className="ml-2 bg-red-500/20 hover:bg-red-500/30 text-red-300 border border-red-500/30 transition-all duration-200 hover:scale-105 px-3 py-2"
        >
          <LogOut className="w-4 h-4 mr-1" />
          <span className="hidden sm:inline">Sign Out</span>
        </Button>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-3 p-3 rounded-xl bg-white/5 backdrop-blur-sm border border-white/10">
      <div className="text-center">
        <p className="text-slate-300 text-sm">Not signed in</p>
        <Button
          onClick={() => window.location.href = "/login"}
          size="sm"
          className="mt-2 bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white"
        >
          Sign In
        </Button>
      </div>
    </div>
  );
};