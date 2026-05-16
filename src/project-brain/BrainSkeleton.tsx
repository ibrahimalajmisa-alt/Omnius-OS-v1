export default function BrainSkeleton() {
  return (
    <div className="flex-1 flex flex-col bg-gray-950">
      <div className="h-10 border-b border-gray-800 flex items-center px-4">
        <span className="text-gray-400 text-sm">Project Brain</span>
      </div>
      <div className="flex-1 p-4 space-y-2">
        <div className="h-4 bg-gray-800 rounded w-2/3"></div>
        <div className="h-4 bg-gray-800 rounded w-1/2"></div>
      </div>
    </div>
  );
}
