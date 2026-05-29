import { createSlice, PayloadAction } from '@reduxjs/toolkit'

interface EditorState {
  title: string
  content: string
  format: 'richtext' | 'markdown'
  isDirty: boolean
  lastSaved: string | null
}

const initialState: EditorState = {
  title: '',
  content: '',
  format: 'richtext',
  isDirty: false,
  lastSaved: null
}

const editorSlice = createSlice({
  name: 'editor',
  initialState,
  reducers: {
    setTitle: (state, action: PayloadAction<string>) => {
      state.title = action.payload
      state.isDirty = true
    },
    setContent: (state, action: PayloadAction<string>) => {
      state.content = action.payload
      state.isDirty = true
    },
    setFormat: (state, action: PayloadAction<'richtext' | 'markdown'>) => {
      state.format = action.payload
    },
    markSaved: (state) => {
      state.isDirty = false
      state.lastSaved = new Date().toISOString()
    },
    resetEditor: () => initialState
  }
})

export const { setTitle, setContent, setFormat, markSaved, resetEditor } = editorSlice.actions
export default editorSlice.reducer
