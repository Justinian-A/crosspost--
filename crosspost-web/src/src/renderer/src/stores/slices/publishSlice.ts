import { createSlice, PayloadAction } from '@reduxjs/toolkit'

export type Platform = 'wechat' | 'zhihu' | 'bilibili' | 'xiaohongshu'
export type PublishStatus = 'pending' | 'publishing' | 'success' | 'failed'

interface PublishRecord {
  id: string
  platform: Platform
  title: string
  status: PublishStatus
  publishedAt: string | null
  error?: string
}

interface PublishState {
  selectedPlatforms: Platform[]
  records: PublishRecord[]
  isPublishing: boolean
  coverImage: string | null
  summary: string
  tags: string[]
}

const initialState: PublishState = {
  selectedPlatforms: [],
  records: [],
  isPublishing: false,
  coverImage: null,
  summary: '',
  tags: []
}

const publishSlice = createSlice({
  name: 'publish',
  initialState,
  reducers: {
    togglePlatform: (state, action: PayloadAction<Platform>) => {
      const index = state.selectedPlatforms.indexOf(action.payload)
      if (index === -1) {
        state.selectedPlatforms.push(action.payload)
      } else {
        state.selectedPlatforms.splice(index, 1)
      }
    },
    setCoverImage: (state, action: PayloadAction<string | null>) => {
      state.coverImage = action.payload
    },
    setSummary: (state, action: PayloadAction<string>) => {
      state.summary = action.payload
    },
    setTags: (state, action: PayloadAction<string[]>) => {
      state.tags = action.payload
    },
    addPublishRecord: (state, action: PayloadAction<PublishRecord>) => {
      state.records.unshift(action.payload)
    },
    updatePublishRecord: (
      state,
      action: PayloadAction<{ id: string; status: PublishStatus; error?: string }>
    ) => {
      const record = state.records.find((r) => r.id === action.payload.id)
      if (record) {
        record.status = action.payload.status
        if (action.payload.status === 'success') {
          record.publishedAt = new Date().toISOString()
        }
        if (action.payload.error) {
          record.error = action.payload.error
        }
      }
    },
    setIsPublishing: (state, action: PayloadAction<boolean>) => {
      state.isPublishing = action.payload
    }
  }
})

export const {
  togglePlatform,
  setCoverImage,
  setSummary,
  setTags,
  addPublishRecord,
  updatePublishRecord,
  setIsPublishing
} = publishSlice.actions
export default publishSlice.reducer
