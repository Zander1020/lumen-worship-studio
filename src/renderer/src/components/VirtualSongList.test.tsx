import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { VirtualSongList } from './VirtualSongList'

describe('VirtualSongList', () => {
  it('limita el renderizado inicial en listas muy grandes y conserva la estructura accesible', () => {
    const items = Array.from({ length: 250 }, (_, idx) => ({
      id: `song-${idx + 1}`,
      title: `Alabanza ${idx + 1}`
    }))

    render(
      <VirtualSongList
        items={items}
        rowHeight={36}
        role="list"
        ariaLabel="Lista virtual de prueba"
        renderItem={(item) => (
          <div key={item.id} role="listitem">
            {item.title}
          </div>
        )}
      />
    )

    const rendered = screen.getAllByRole('listitem')
    expect(rendered.length).toBe(100)
    expect(screen.getByText('Alabanza 1')).toBeInTheDocument()
    expect(screen.queryByText('Alabanza 250')).not.toBeInTheDocument()
  })
})
