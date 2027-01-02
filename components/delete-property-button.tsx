"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

export function DeletePropertyButton({ id }: { id: string }) {
  const [busy, setBusy] = useState(false);
  const router = useRouter();

  async function remove() {
    const confirmed = window.confirm(
      "Permanently remove this property? Its listing and uploaded photos will be deleted and cannot be restored. Enquiry and site-visit history will be retained where possible. To advertise this property again, you must create a new listing."
    );
    if (!confirmed) return;

    setBusy(true);
    const supabase = createClient();

    // Read the image paths before deleting the property (the metadata rows cascade).
    const { data: images, error: imageQueryError } = await supabase
      .from("property_images")
      .select("storage_path")
      .eq("property_id", id);

    if (imageQueryError) {
      setBusy(false);
      window.alert(`Unable to load property photos: ${imageQueryError.message}`);
      return;
    }

    // Storage objects do not cascade with the database row, so remove them explicitly.
    const paths = (images ?? []).map((image) => image.storage_path).filter(Boolean);
    if (paths.length) {
      const { error: storageError } = await supabase.storage
        .from("property-images")
        .remove(paths);
      if (storageError) {
        setBusy(false);
        window.alert(`Unable to remove property photos. The listing was not deleted. ${storageError.message}`);
        return;
      }
    }

    // RLS and the owner_id condition ensure sellers can only delete their own listing.
    const { data: userResult, error: userError } = await supabase.auth.getUser();
    if (userError || !userResult.user) {
      setBusy(false);
      window.alert("Your session has expired. Please sign in again.");
      return;
    }

    const { error: deleteError } = await supabase
      .from("properties")
      .delete()
      .eq("id", id)
      .eq("owner_id", userResult.user.id);

    setBusy(false);
    if (deleteError) {
      window.alert(`Unable to delete listing: ${deleteError.message}`);
      return;
    }

    window.alert("Your property listing and photos have been permanently removed. Create a new listing if you want to advertise it again.");
    router.refresh();
  }

  return (
    <button
      type="button"
      disabled={busy}
      onClick={remove}
      className="rounded-lg border border-red-200 px-3 py-2 text-sm font-semibold text-red-600 hover:bg-red-50 disabled:opacity-50"
    >
      {busy ? "Removing..." : "Remove listing"}
    </button>
  );
}
