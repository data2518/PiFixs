            {mediaTab === "video" ? <Video className="w-7 h-7 mb-1.5 opacity-60" /> : mediaTab === "activity" ? <Calendar className="w-7 h-7 mb-1.5 opacity-60" /> : <ImageIcon className="w-7 h-7 mb-1.5 opacity-60" />}
            <span className="text-xs">{mediaTab === "video" ? "ยังไม่มีวิดีโอ" : mediaTab === "activity" ? "ยังไม่มีรูปกิจกรรม" : "ยังไม่มีรูปภาพ"}</span>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-2.5">
            {filtered.map((item) => (
              <div key={item.id} className="relative group rounded-xl overflow-hidden border border-gray-100 aspect-square bg-gray-50">
                {item.type === "video" ? <video src={item.url} controls className="w-full h-full object-cover" /> : <img src={item.url} alt={item.name} className="w-full h-full object-cover" />}
                <button type="button" onClick={() => onDelete(item.id)} className="absolute top-1.5 right-1.5 w-6 h-6 rounded-full bg-black/60 text-white flex items-center justify-center hover:bg-red-600">
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="bg-white rounded-2xl p-4 shadow-sm border border-purple-100">
        <p className="text-xs font-bold text-gray-500 uppercase mb-2">PFX Wallet</p>
        <div className="flex items-center justify-between">
          <span className="text-sm text-gray-600">ยอด PFX</span>
          <span className="text-2xl font-bold text-gray-900">0 <span className="text-sm font-medium text-purple-600">PFX</span></span>
        </div>
      </div>
    </div>
  );
}
