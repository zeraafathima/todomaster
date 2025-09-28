import { Toaster } from "@repo/ui/toast";
import type { QueryClient } from "@tanstack/react-query";
import {
  createRootRouteWithContext,
  Outlet,
} from "@tanstack/react-router";

export const Route = createRootRouteWithContext<{
  queryClient: QueryClient;
}>()({
  component: RootComponent,
  notFoundComponent: () => {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 flex items-center justify-center relative overflow-hidden">
        {/* Animated background */}
        <div className="absolute inset-0">
          <div className="absolute top-1/4 left-1/4 w-64 h-64 bg-gradient-to-r from-purple-500/10 to-blue-500/10 rounded-full animate-pulse"></div>
          <div className="absolute bottom-1/4 right-1/4 w-48 h-48 bg-gradient-to-r from-pink-500/10 to-purple-500/10 rounded-full animate-pulse delay-1000"></div>
        </div>
        
        <div className="text-center relative z-10">
          <div className="p-6 bg-white/5 backdrop-blur-sm border border-white/10 rounded-full w-24 h-24 mx-auto mb-8 flex items-center justify-center">
            <div className="text-4xl animate-bounce">📋</div>
          </div>
          <h2 className="text-3xl font-bold bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent mb-4">
            Page Not Found
          </h2>
          <p className="text-slate-400 mb-8 text-lg">The page you're looking for doesn't exist.</p>
          <button
            onClick={() => window.location.href = '/'}
            className="px-8 py-3 bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white rounded-xl font-medium transition-all duration-200 transform hover:scale-105 shadow-lg hover:shadow-xl"
          >
            Go Home
          </button>
        </div>
      </div>
    );
  },
});

function RootComponent() {
  return (
    <>
      <Toaster />
      <Outlet />
    </>
  );
}