Authorization: `Bearer ${piAccessToken}`,
          },
          body: JSON.stringify({ pathname: old }),
        });
        if (!res.ok) {
          const data = await res.json().catch(() => ({}));
          setErr(data?.error || "ลบไฟล์บนเซิร์ฟเวอร์ไม่สำเร็จ");
        }
      } catch {
        setErr("ไม่สามารถเชื่อมต่อเซิร์ฟเวอร์เพื่อลบรูปได้");
      }
    }
  };

  return (
    <div className="bg-white rounded-2xl p-4 shadow-sm border border-purple-100">
      <div className="flex items-center gap-4">
        <div className="relative shrink-0">
          <button
            type="button"
            aria-label="เปลี่ยนรูปโปรไฟล์"
            onClick={() => inputRef.current?.click()}
            disabled={saving}
            className="w-16 h-16 rounded-full overflow-hidden bg-purple-100 border-2 border-purple-200 flex items-center justify-center"
          >
            {avatarUrl ? (
              <img
                src={avatarUrl}
                alt={username}
                onError={() => {
                  setAvatarUrl(null);
                  try {
                    localStorage.removeItem(sKey);
                  } catch {}
                }}
                className="w-full h-full object-cover"
              />
            ) : (
              <User className="w-7 h-7 text-purple-600" />
            )}
          </button>
          <button
            type="button"
            aria-label="อัปโหลดรูปโปรไฟล์"
            onClick={() => inputRef.current?.click()}
            disabled={saving}
            className="absolute -bottom-1 -right-1 w-7 h-7 rounded-full bg-purple-600 text-white flex items-center justify-center border-2 border-white"
          >
            <Camera className="w-3.5 h-3.5" />
          </button>
          {avatarUrl && (
            <button
              type="button"
              aria-label="ลบรูปโปรไฟล์"
              onClick={onRemove}
              disabled={saving}
              className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-red-500 text-white flex items-center justify-center border border-white"
            >
              <Trash2 className="w-3 h-3" />
            </button>
          )}
          <input
            ref={inputRef}
            type="file"
            accept="image/png,image/jpeg,image/webp"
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
