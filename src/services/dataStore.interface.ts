/**
 * DataStore Interface (Matt Pocock Codebase Design Seam)
 *
 * Contrato uniforme para desacoplar el origen de datos (Supabase vs LocalStorage)
 * de los servicios y componentes consumidores.
 */
export interface DataStore<T> {
  getAll(): Promise<T[]>
  getById(id: string): Promise<T | null>
  create(item: Partial<T>): Promise<T>
  update(id: string, updates: Partial<T>): Promise<T>
  delete(id: string): Promise<void>
}

export type StorageDriver = 'supabase' | 'local'

export interface StorageAdapterInfo {
  driver: StorageDriver
  isOnline: boolean
  isCloudSynced: boolean
}
