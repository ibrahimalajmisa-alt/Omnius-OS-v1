import EditorSkeleton from '../editor/EditorSkeleton';
import ChatPanel from './ChatPanel';
import TerminalPanel from '../terminal/TerminalPanel';
import Sidebar from './Sidebar';
import ActivityBar from './ActivityBar';

export default function Layout() {
  return (
    <div className="flex h-screen bg-[#1e1e1e] text-[#cccccc] font-sans overflow-hidden selection:bg-[#264f78]">
      <ActivityBar />
      <Sidebar />

      {/* Main Content */}
      <div className="flex flex-col flex-1 min-w-0 bg-[#1e1e1e]">
        <div className="flex-1 overflow-hidden min-h-0 bg-[#1e1e1e]">
          <EditorSkeleton />
        </div>
        <div className="h-[300px] shrink-0 border-t border-[#333]">
          <TerminalPanel />
        </div>
      </div>

      <ChatPanel />
    </div>
  );
}
