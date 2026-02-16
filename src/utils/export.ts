export function downloadSVG(svgElement: SVGSVGElement, filename = 'code-art.svg'): void {
  const serializer = new XMLSerializer()
  const svgString = serializer.serializeToString(svgElement)
  const blob = new Blob([svgString], { type: 'image/svg+xml;charset=utf-8' })
  const url = URL.createObjectURL(blob)

  const link = document.createElement('a')
  link.href = url
  link.download = filename
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)
}

export function downloadPNG(
  svgElement: SVGSVGElement,
  filename = 'code-art.png',
  scaleFactor = 2
): void {
  const serializer = new XMLSerializer()
  const svgString = serializer.serializeToString(svgElement)

  const canvas = document.createElement('canvas')
  const bbox = svgElement.getBoundingClientRect()
  canvas.width = bbox.width * scaleFactor
  canvas.height = bbox.height * scaleFactor

  const ctx = canvas.getContext('2d')
  if (!ctx) return

  const img = new Image()
  const blob = new Blob([svgString], { type: 'image/svg+xml;charset=utf-8' })
  const url = URL.createObjectURL(blob)

  img.onload = () => {
    ctx.scale(scaleFactor, scaleFactor)
    ctx.drawImage(img, 0, 0, bbox.width, bbox.height)
    URL.revokeObjectURL(url)

    canvas.toBlob((pngBlob) => {
      if (!pngBlob) return
      const pngUrl = URL.createObjectURL(pngBlob)
      const link = document.createElement('a')
      link.href = pngUrl
      link.download = filename
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      URL.revokeObjectURL(pngUrl)
    }, 'image/png')
  }

  img.src = url
}
