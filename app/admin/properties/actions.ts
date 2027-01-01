"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

async function requireAdmin(){const supabase=await createClient();const {data:{user}}=await supabase.auth.getUser();if(!user)redirect("/login");const {data:profile}=await supabase.from("profiles").select("role").eq("id",user.id).maybeSingle();if(profile?.role!=="admin")redirect("/");return {supabase,user};}
export async function approveProperty(formData:FormData){const {supabase,user}=await requireAdmin();const id=String(formData.get("id")??"");if(!id)return;const {error}=await supabase.from("properties").update({status:"active",is_verified:false,approved_by:user.id,approved_at:new Date().toISOString(),rejection_reason:null}).eq("id",id);if(error)throw new Error(error.message);revalidatePath("/admin/properties");revalidatePath("/properties");revalidatePath("/");}
export async function rejectProperty(formData:FormData){const {supabase}=await requireAdmin();const id=String(formData.get("id")??"");const reason=String(formData.get("reason")??"").trim();if(!id)return;const {error}=await supabase.from("properties").update({status:"rejected",is_verified:false,rejection_reason:reason||"Please review the listing details and resubmit."}).eq("id",id);if(error)throw new Error(error.message);revalidatePath("/admin/properties");revalidatePath("/my-properties");}

export async function verifyProperty(formData:FormData){
  const {supabase,user}=await requireAdmin();
  const id=String(formData.get("id")??"");
  const note=String(formData.get("verification_note")??"").trim();
  if(!id) return;
  if(note.length>1000) throw new Error("Verification note must be 1000 characters or fewer.");
  const {error}=await supabase.from("properties").update({is_verified:true,verified_by:user.id,verified_at:new Date().toISOString(),verification_note:note||null}).eq("id",id).eq("status","active");
  if(error) throw new Error(error.message);
  revalidatePath("/admin/properties"); revalidatePath("/properties"); revalidatePath("/"); revalidatePath(`/properties/${id}`);
}

export async function savePropertyCoordinates(propertyId: string, latitude: number, longitude: number) {
  const { supabase } = await requireAdmin();
  if (!propertyId || !Number.isFinite(latitude) || !Number.isFinite(longitude) || latitude < -90 || latitude > 90 || longitude < -180 || longitude > 180) {
    return { ok: false as const, message: "Please select a valid map location." };
  }
  const { error } = await supabase.from("properties").update({ latitude, longitude }).eq("id", propertyId);
  if (error) return { ok: false as const, message: error.message };
  revalidatePath("/admin/properties/locations");
  revalidatePath("/properties");
  revalidatePath(`/properties/${propertyId}`);
  revalidatePath("/");
  return { ok: true as const };
}
