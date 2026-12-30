import { defineComponent } from 'vue'
import { describe, expect, it, vi } from 'vitest'
import { useAbpPopup } from './use-abp-popup'

interface PopupData {
  id: string
}

function setup() {
  const onOpenChange = vi.fn<(opened: boolean) => void>()
  const Content = defineComponent({
    name: 'PopupTestContent',
    setup: () => () => null,
  })
  const [popup, api] = useAbpPopup<PopupData>(Content, { onOpenChange })
  return { api, onOpenChange, popup }
}

describe('useAbpPopup', () => {
  it('opens and closes the popup and keeps the current data', () => {
    const { api, onOpenChange, popup } = setup()

    expect(popup).toBeDefined()
    expect(api.opened.value).toBe(false)
    api.open({ id: '1' })
    expect(api.opened.value).toBe(true)
    expect(api.data.value).toEqual({ id: '1' })
    expect(onOpenChange).toHaveBeenCalledWith(true)

    api.open()
    expect(api.data.value).toEqual({ id: '1' })
    expect(onOpenChange).toHaveBeenCalledTimes(1)

    api.close()
    expect(api.opened.value).toBe(false)
    expect(onOpenChange).toHaveBeenLastCalledWith(false)
  })

  it('supports setting data and state through the API', () => {
    const { api } = setup()

    api.setData({ id: '2' })
    expect(api.data.value).toEqual({ id: '2' })
    api.setState({ opened: true })
    expect(api.opened.value).toBe(true)
    api.toggle()
    expect(api.opened.value).toBe(false)
    api.setState({ data: undefined })
    expect(api.data.value).toBeUndefined()
  })
})
