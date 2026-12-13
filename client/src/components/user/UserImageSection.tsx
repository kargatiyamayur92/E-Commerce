import { useRef, useState } from "react";
import { Camera, Trash2, User as UserIcon } from "lucide-react";
import toast from "react-hot-toast";
import { useAppDispatch, useAppSelector } from "../../store/hooks";
import { setUserAvatar } from "../../store/slices/authSlice";
import { userApi } from "../../api/user.api";

export default function UserImageSection() {
  const dispatch = useAppDispatch();
  const { user } = useAppSelector((state) => state.auth);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [uploading, setUploading] = useState(false);

  const handleImageChange = async (
    event: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const file = event.target.files?.[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      toast.error("Please select a valid image file");
      event.target.value = "";
      return;
    }

    if (file.size > 3 * 1024 * 1024) {
      toast.error("Image must be smaller than 3 MB");
      event.target.value = "";
      return;
    }

    try {
      setUploading(true);

      const response = await userApi.uploadProfileImage(file);

      // Update Redux with the updated user returned by backend
      dispatch(setUserAvatar(response.data.data.image ?? null));

      toast.success("Profile image updated successfully");
    } catch (error: any) {
      toast.error(
        error?.response?.data?.message || "Failed to upload profile image",
      );
    } finally {
      setUploading(false);

      // Allow selecting the same image again
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  };

  const handleRemoveImage = () => {
    toast.error("Image removal requires a backend delete-image endpoint");
  };

  return (
    <div className="liquid-glass rounded-2xl p-6">
      <div className="flex flex-col items-center gap-5 sm:flex-row">
        <div className="relative">
          <div className="flex h-24 w-24 items-center justify-center overflow-hidden rounded-2xl border-2 border-cyan-400/40 bg-gradient-to-br from-cyan-500/20 to-indigo-500/20 shadow-lg">
            {user?.image ? (
              <img
                src={user.image}
                alt="Profile"
                className="h-full w-full rounded-2xl object-cover"
              />
            ) : (
              <UserIcon className="h-10 w-10 text-[#ffffff]" />
            )}
          </div>

          <button
            type="button"
            disabled={uploading}
            onClick={() => fileInputRef.current?.click()}
            title="Upload user image"
            className="absolute -bottom-2 -right-2 flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-r from-cyan-500 to-indigo-500 text-white shadow-lg transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Camera className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 text-center sm:text-left">
          <h3 className="font-display text-lg font-semibold text-white">
            User Image Section
          </h3>

          <p className="mt-1 text-xs text-slate-400">
            Upload your profile photo (PNG, JPG, WEBP up to 3 MB).
          </p>

          <input
            ref={fileInputRef}
            type="file"
            accept="image/png,image/jpeg,image/webp"
            onChange={handleImageChange}
            disabled={uploading}
            className="hidden"
          />

          <div className="mt-3 flex flex-wrap justify-center gap-2.5 sm:justify-start">
            <button
              type="button"
              disabled={uploading}
              onClick={() => fileInputRef.current?.click()}
              className="glass-btn-secondary text-xs disabled:opacity-50"
            >
              <Camera className="h-3.5 w-3.5" />
              {uploading
                ? "Uploading..."
                : user?.image
                  ? "Change Image"
                  : "Add User Image"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
