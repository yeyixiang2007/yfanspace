import { readProfile } from "@/lib/admin/data";
import { ProfileForm } from "@/components/admin/ProfileForm";
import { updateProfile } from "./actions";

export default function AdminProfilePage() {
  const profile = readProfile();

  return (
    <div>
      <h1 className="text-2xl font-bold text-foreground">个人信息管理</h1>
      <p className="mt-1 text-sm text-muted-foreground">
        编辑首页展示的个人信息卡内容
      </p>

      <div className="mt-6 rounded-xl border border-border p-6">
        <ProfileForm action={updateProfile} defaultValues={profile} />
      </div>
    </div>
  );
}
