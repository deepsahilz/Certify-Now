import { createClient } from '@/utils/supabase/server'

const BUCKET = 'certify-now'

export function assetPath(userId, templateId) {
  return `template-assets/${userId}/${templateId}.pdf`
}

export function previewPath(userId, templateId) {
  return `template-previews/${userId}/${templateId}.png`
}

/**
 * Get a short-lived signed URL for a private asset.
 * @param {string} path  e.g. template-assets/{userId}/{templateId}.pdf
 * @param {number} expiresIn  seconds
 */
export async function getAssetSignedUrl(path, expiresIn = 300) {
  const supabase = await createClient()
  const { data, error } = await supabase.storage
    .from(BUCKET)
    .createSignedUrl(path, expiresIn)
  if (error) throw new Error(`Signed URL failed: ${error.message}`)
  return data.signedUrl
}

/**
 * Get the public URL for a preview image.
 * @param {string} path  e.g. template-previews/{userId}/{templateId}.png
 */
export function getPreviewPublicUrl(supabaseUrl, path) {
  return `${supabaseUrl}/storage/v1/object/public/${BUCKET}/${path}`
}

/**
 * Delete both asset and preview from the single bucket.
 */
export async function deleteTemplateFiles(assetFilePath, previewFilePath) {
  const supabase = await createClient()
  await supabase.storage.from(BUCKET).remove([assetFilePath, previewFilePath])
}
