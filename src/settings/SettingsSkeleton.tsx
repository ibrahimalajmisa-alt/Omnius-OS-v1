import { Settings } from 'lucide-react';

export default function SettingsSkeleton() {
  return (
    <button className="p-2 bg-gray-800 hover:bg-gray-700 text-gray-400 hover:text-white rounded-md shadow-lg transition-colors" title="Settings Placeholder">
      <Settings className="w-5 h-5" />
    </button>
  );
}
