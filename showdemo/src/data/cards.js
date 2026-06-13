export const cards = [
  {
    id: '001',
    title: '卡片 1',
    description: '这是第一张卡片的内容',
    page: 'Page001'
  },
  {
    id: '002',
    title: '卡片 2',
    description: '这是第二张卡片的内容',
    page: 'Page002'
  },
  {
    id: '003',
    title: '卡片 3',
    description: '这是第三张卡片的内容',
    page: 'Page003'
  },
  {
    id: '004',
    title: '卡片 4',
    description: '这是第四张卡片的内容',
    page: 'Page004'
  }
]

export const getCardById = (id) => {
  return cards.find(card => card.id === id)
}