import { Files, Search, Settings, User, GitBranch, MessageSquareCode } from 'lucide-react';
import { useStore } from '../store';

export default function ActivityBar() {
  const { isChatOpen, toggleChat } = useStore();

  return (
    <div className="w-12 shrink-0 bg-[#333333] flex flex-col items-center py-2 z-10 border-r border-[#1e1e1e]">
      <div className="flex-1 space-y-4 w-full">
        <div className="cursor-pointer w-full flex justify-center py-2 border-l-2 border-white">
          <Files className="w-6 h-6 text-white" strokeWidth={1.5} />
        </div>
        <div className="cursor-pointer w-full flex justify-center py-2 border-l-2 border-transparent hover:text-white">
          <Search className="w-6 h-6 text-[#858585] hover:text-white" strokeWidth={1.5} />
        </div>
        <div className="cursor-pointer w-full flex justify-center py-2 border-l-2 border-transparent">
          <GitBranch className="w-6 h-6 text-[#858585] hover:text-white" strokeWidth={1.5} />
        </div>
        <div 
          onClick={toggleChat}
          className={`cursor-pointer w-full flex justify-center py-2 border-l-2 ${isChatOpen ? 'border-white text-white' : 'border-transparent text-[#858585] hover:text-white'}`}
        >
          <MessageSquareCode className="w-6 h-6" strokeWidth={1.5} />
        </div>
      </div>
      <div className="space-y-4 w-full flex flex-col items-center mb-2">
        <div className="cursor-pointer py-2">
          <User className="w-6 h-6 text-[#858585] hover:text-white" strokeWidth={1.5} />
        </div>
        <div className="cursor-pointer py-2">
          <Settings className="w-6 h-6 text-[#858585] hover:text-white" strokeWidth={1.5} />
        </div>
      </div>
    </div>
  );
}
