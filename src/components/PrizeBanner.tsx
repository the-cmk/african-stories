export default function PrizeBanner() {
  return (
    <div className="mx-4 mb-6">
      <div className="bg-brand-green rounded-2xl px-5 py-4 flex items-center justify-between max-w-md mx-auto">
        <div>
          <p className="text-xs text-green-300 uppercase tracking-widest font-medium mb-0.5">
            Weekly Winner
          </p>
          <p className="text-white font-bold text-lg leading-none">$50 Cash</p>
        </div>

        <div className="w-px h-8 bg-green-700 mx-3" />

        <div className="text-right">
          <p className="text-xs text-green-300 uppercase tracking-widest font-medium mb-0.5">
            Story of the Year
          </p>
          <p className="text-white font-bold leading-tight">
            Ray-Ban Meta Glasses
          </p>
        </div>

        {/* decorative dot */}
        <span className="text-2xl ml-3">🏆</span>
      </div>
    </div>
  );
}
