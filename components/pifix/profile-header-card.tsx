onChange={onFile}
            className="hidden"
          />
        </div>
        <div className="min-w-0">
          <p className="text-lg font-bold text-gray-900 truncate">{username}</p>
          {isConnected && (
            <span className="mt-1 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 text-xs font-medium text-emerald-800">
              <span className="w-2 h-2 rounded-full bg-emerald-500" /> เชื่อมต่อกับ Pi Network แล้ว
            </span>
          )}
        </div>
      </div>
      {err && <p className="mt-2 text-xs text-red-600">{err}</p>}
      <div className="mt-3 pt-2.5 border-t border-gray-100 flex items-center justify-between text-xs text-gray-500">
        <span className="flex items-center gap-1.5">
          <RefreshCw className={`w-3.5 h-3.5 ${saving ? "animate-spin" : ""}`} />
          {saving ? "กำลังบันทึก..." : `อัปเดตล่าสุด ${timeText}`}
        </span>
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          disabled={saving}
          className="text-purple-600 font-medium"
        >
          {avatarUrl ? "เปลี่ยนรูปโปรไฟล์" : "+ เพิ่มรูปโปรไฟล์"}
        </button>
      </div>
    </div>
  );
}
