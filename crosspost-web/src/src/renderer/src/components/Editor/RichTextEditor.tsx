import { useRef } from 'react'
import { Editor } from '@tinymce/tinymce-react'
import { Editor as TinyMCEEditor } from 'tinymce'

interface RichTextEditorProps {
  value: string
  onChange: (content: string) => void
  placeholder?: string
}

function RichTextEditor({ value, onChange, placeholder }: RichTextEditorProps): JSX.Element {
  const editorRef = useRef<TinyMCEEditor | null>(null)

  const handleInit = (_evt: unknown, editor: TinyMCEEditor): void => {
    editorRef.current = editor
  }

  return (
    <Editor
      apiKey="no-api-key"
      onInit={handleInit}
      value={value}
      onEditorChange={(content) => onChange(content)}
      init={{
        height: 500,
        menubar: false,
        placeholder: placeholder || '开始编写内容...',
        plugins: [
          'advlist',
          'autolink',
          'lists',
          'link',
          'image',
          'charmap',
          'preview',
          'anchor',
          'searchreplace',
          'visualblocks',
          'code',
          'fullscreen',
          'insertdatetime',
          'media',
          'table',
          'help',
          'wordcount',
          'codesample'
        ],
        toolbar:
          'undo redo | blocks | ' +
          'bold italic forecolor | alignleft aligncenter ' +
          'alignright alignjustify | bullist numlist outdent indent | ' +
          'removeformat | image media codesample | help',
        content_style: `
          body {
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
            font-size: 16px;
            line-height: 1.6;
            padding: 16px;
          }
          img {
            max-width: 100%;
            height: auto;
          }
          pre {
            background-color: #f4f4f4;
            padding: 16px;
            border-radius: 4px;
            overflow-x: auto;
          }
          code {
            background-color: #f4f4f4;
            padding: 2px 4px;
            border-radius: 3px;
            font-size: 0.9em;
          }
          blockquote {
            border-left: 4px solid #ddd;
            margin: 16px 0;
            padding: 8px 16px;
            color: #666;
          }
        `,
        images_upload_handler: async (blobInfo) => {
          return new Promise((resolve) => {
            const reader = new FileReader()
            reader.onloadend = () => {
              resolve(reader.result as string)
            }
            reader.readAsDataURL(blobInfo.blob())
          })
        },
        file_picker_types: 'image media',
        automatic_uploads: true
      }}
    />
  )
}

export default RichTextEditor
