import cytoscape from 'cytoscape'
import { useEffect, useRef } from 'react'
import type { ProjectEdge, ProjectNode } from '../types'

type Props = {
  nodes: ProjectNode[]
  edges: ProjectEdge[]
  selectedId: string | null
  onSelect: (id: string | null, kind: 'node' | 'edge') => void
}

export function SystemMap({ nodes, edges, selectedId, onSelect }: Props) {
  const host = useRef<HTMLDivElement>(null)
  const cyRef = useRef<cytoscape.Core | null>(null)
  const onSelectRef = useRef(onSelect)

  useEffect(() => {
    onSelectRef.current = onSelect
  }, [onSelect])

  useEffect(() => {
    if (!host.current) return
    const cy = cytoscape({
      container: host.current,
      elements: [
        ...nodes.map((node) => ({
          data: { id: node.id, label: node.label },
          position: { x: node.x, y: node.y },
          classes: node.shock ? 'shock' : undefined,
        })),
        ...edges.map((edge) => ({
          data: {
            id: edge.id,
            source: edge.source,
            target: edge.target,
            label: `${edge.polarity === 'positive' ? '+' : '−'} · ${edge.lag}${edge.contested ? ' · contested' : ''}`,
          },
          classes: [edge.polarity === 'negative' ? 'negative' : '', edge.contested ? 'contested' : ''].filter(Boolean).join(' '),
        })),
      ],
      style: [
        {
          selector: 'node',
          style: {
            'background-color': '#ffffff',
            'border-color': '#1B2A4A',
            'border-width': 2,
            label: 'data(label)',
            color: '#1B2A4A',
            'font-size': 12,
            'font-family': 'Source Sans 3, sans-serif',
            'text-wrap': 'wrap',
            'text-max-width': '108px',
            'text-valign': 'center',
            'text-halign': 'center',
            width: 132,
            height: 74,
            shape: 'round-rectangle',
            'overlay-opacity': 0,
          },
        },
        {
          selector: 'node.shock',
          style: { 'border-color': '#9E1B2E', 'border-width': 3 },
        },
        {
          selector: 'node:selected',
          style: { 'background-color': '#3A9FE0', color: '#1B2A4A', 'border-color': '#1B2A4A' },
        },
        {
          selector: 'edge',
          style: {
            width: 2,
            'line-color': '#0077C8',
            'target-arrow-color': '#0077C8',
            'target-arrow-shape': 'triangle',
            'curve-style': 'bezier',
            label: 'data(label)',
            'font-size': 10,
            'font-family': 'Source Sans 3, sans-serif',
            color: '#1B2A4A',
            'text-background-color': '#F3F6FA',
            'text-background-opacity': 1,
            'text-background-padding': '2px',
            'overlay-opacity': 0,
          },
        },
        {
          selector: 'edge.negative',
          style: { 'line-color': '#1B2A4A', 'target-arrow-color': '#1B2A4A', 'line-style': 'dashed' },
        },
        { selector: 'edge.contested', style: { 'line-style': 'dotted' } },
        { selector: 'edge:selected', style: { width: 3 } },
      ] as cytoscape.StylesheetJson,
      layout: { name: 'preset' },
      wheelSensitivity: 0.15,
      minZoom: 0.35,
      maxZoom: 2.2,
      boxSelectionEnabled: false,
      autoungrabify: true,
    })
    cyRef.current = cy
    cy.on('tap', 'node', (event) => onSelectRef.current(event.target.id(), 'node'))
    cy.on('tap', 'edge', (event) => onSelectRef.current(event.target.id(), 'edge'))
    cy.on('tap', (event) => {
      if (event.target === cy) onSelectRef.current(null, 'node')
    })
    if (nodes.length) cy.fit(undefined, 28)
    const observer = new ResizeObserver(() => cy.resize())
    observer.observe(host.current)
    return () => {
      observer.disconnect()
      cy.destroy()
      cyRef.current = null
    }
  }, [nodes, edges])

  useEffect(() => {
    const cy = cyRef.current
    if (!cy) return
    cy.elements().unselect()
    if (selectedId) cy.$id(selectedId).select()
  }, [selectedId])

  return (
    <div className="overflow-hidden rounded-2xl border border-line bg-paper">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line bg-white px-3 py-2">
        <p className="footnote">Drag the canvas to move. Scroll to zoom. The node list beside this map is the keyboard path.</p>
        <button type="button" className="btn-quiet" onClick={() => cyRef.current?.fit(undefined, 28)}>
          Fit the map
        </button>
      </div>
      <div ref={host} className="h-[640px]" role="img" aria-label="Systems map. Use the node list to inspect each element." />
    </div>
  )
}
