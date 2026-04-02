import { useEffect, useRef, useState } from 'react';
import * as d3 from 'd3';
import { Person } from '../types';
import { cn } from '../lib/utils';

interface FamilyTreeProps {
  persons: Person[];
  onNodeClick: (person: Person) => void;
  onLongPress: (person: Person) => void;
}

interface HierarchyNode extends Person {
  children?: HierarchyNode[];
  spouse?: Person;
}

export default function FamilyTree({ persons, onNodeClick, onLongPress }: FamilyTreeProps) {
  const svgRef = useRef<SVGSVGElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!svgRef.current || !containerRef.current || persons.length === 0) return;

    // Clear previous SVG content
    d3.select(svgRef.current).selectAll('*').remove();

    const width = containerRef.current.clientWidth;
    const height = containerRef.current.clientHeight;

    // Build hierarchy
    const buildHierarchy = (person: Person, allowChildren: boolean = true, allowSpouse: boolean = true): HierarchyNode => {
      const node: HierarchyNode = { ...person };
      
      // Find spouse if allowed
      if (allowSpouse && person.spouseId) {
        node.spouse = persons.find(p => p.id === person.spouseId);
      }

      // Find children if allowed
      if (allowChildren) {
        const children = persons.filter(p => 
          (p.fatherId === person.id || p.motherId === person.id)
        );
        
        if (children.length > 0) {
          node.children = children.map(child => buildHierarchy(child, true, true));
        }
      }
      
      return node;
    };

    // Find roots
    const roots: HierarchyNode[] = [];
    
    // 1. Rais's Birth Family (Dukri & Tini)
    const dukri = persons.find(p => p.id === 'dukri');
    let dukriNode: HierarchyNode | null = null;
    if (dukri) {
      dukriNode = buildHierarchy(dukri, true, true);
      // In this branch, children should not have children or spouses
      if (dukriNode.children) {
        dukriNode.children = dukriNode.children.map(c => {
          return { ...c, children: undefined, spouse: undefined, spouseId: undefined };
        });
      }
    }

    // 2. Juminah's Birth Family (Ahmad & Tarmah)
    const ahmad = persons.find(p => p.id === 'ahmad');
    let ahmadNode: HierarchyNode | null = null;
    if (ahmad) {
      ahmadNode = buildHierarchy(ahmad, true, true);
      // In this branch, children should not have children or spouses
      if (ahmadNode.children) {
        ahmadNode.children = ahmadNode.children.map(c => {
          return { ...c, children: undefined, spouse: undefined, spouseId: undefined };
        });
      }
    }

    // 3. The Main Branch (Rais & Juminah and descendants)
    const rais = persons.find(p => p.id === 'rais');
    if (rais) {
      const mainBranch = buildHierarchy(rais, true);
      // Create dummy path to level 3 (Dukri is L1, Rais sibling is L2, Main is L3)
      const dummy2 = { id: 'dummy-2', name: '', gender: 'male', children: [mainBranch] } as HierarchyNode;
      const dummy1 = { id: 'dummy-1', name: '', gender: 'male', children: [dummy2] } as HierarchyNode;
      
      // Order: [Dukri] [Main] [Ahmad] to keep it centered
      if (dukriNode) roots.push(dukriNode);
      roots.push(dummy1);
      if (ahmadNode) roots.push(ahmadNode);
    } else {
      if (dukriNode) roots.push(dukriNode);
      if (ahmadNode) roots.push(ahmadNode);
    }

    const rootData = { 
      id: 'virtual-root', 
      name: 'Virtual Root', 
      gender: 'male', 
      children: roots 
    } as HierarchyNode;

    if (!rootData) return;

    const hierarchy = d3.hierarchy(rootData);
    
    // Tree layout settings
    const nodeWidth = 180;
    const nodeHeight = 120;
    const levelHeight = 200; // Slightly reduced for compactness

    const treeLayout = d3.tree<HierarchyNode>()
      .nodeSize([180, levelHeight]) // Reduced from 200 to 180
      .separation((a, b) => {
        // Increase separation if either node has a spouse to prevent overlap
        const aHasSpouse = !!a.data.spouse;
        const bHasSpouse = !!b.data.spouse;
        return (aHasSpouse || bHasSpouse) ? 1.4 : 1; // Reduced from 1.5 to 1.4
      });

    const root = treeLayout(hierarchy);

    // Apply manual shifts for specific nodes
    root.descendants().forEach((d: any) => {
      if (d.data.id === 'lilis') {
        d.x -= 40; // Shift Lilis & Budi left
      }
    });

    const svg = d3.select(svgRef.current)
      .attr('width', '100%')
      .attr('height', '100%')
      .call(d3.zoom<SVGSVGElement, unknown>()
        .scaleExtent([0.1, 2]) // Allow more zoom out
        .on('zoom', (event) => {
          g.attr('transform', event.transform);
        }))
      .append('g');

    // Adjust vertical starting point if virtual root is used
    const verticalOffset = roots.length > 1 ? -100 : 0;
    const g = svg.append('g')
      .attr('transform', `translate(${width / 2}, ${100 + verticalOffset})`);

    // Draw links (Sibling/Parent-Child lines)
    g.selectAll('.link')
      .data(root.links().filter(d => 
        d.source.data.id !== 'virtual-root' &&
        !d.source.data.id.startsWith('dummy-') &&
        !d.target.data.id.startsWith('dummy-')
      )) // Hide links from virtual root and dummy nodes
      .enter()
      .append('path')
      .attr('class', 'link')
      .attr('fill', 'none')
      .attr('stroke', '#d1d5db')
      .attr('stroke-width', 2)
      .attr('d', (d: any) => {
        const sourceHasSpouse = !!d.source.data.spouse;
        const targetHasSpouse = !!d.target.data.spouse;
        
        // Start from middle of parents' marriage line (heart) or bottom of single parent
        const sourceX = d.source.x;
        const sourceY = sourceHasSpouse ? d.source.y - 40 : d.source.y + 45;
        
        // End at the specific child (always the left card if they have a spouse)
        const targetX = targetHasSpouse ? d.target.x - 70 : d.target.x;
        const targetY = d.target.y - 80;
        
        // Branch below the parents' name tags to ensure it "passes through the middle"
        // Name tags end at d.source.y + 50, so we branch at +70
        const midY = sourceHasSpouse 
          ? Math.min(d.source.y + 70, targetY - 20) 
          : sourceY + 20;
        
        return `M${sourceX},${sourceY}
                V${midY}
                H${targetX}
                V${targetY}`;
      });

    // Draw manual "merging" links for Rais & Juminah
    const raisSibling = root.descendants().find(d => d.data.id === 'rais' && d.depth === 2 && d.parent?.data.id === 'dukri');
    const juminahSibling = root.descendants().find(d => d.data.id === 'juminah' && d.depth === 2 && d.parent?.data.id === 'ahmad');
    const raisMain = root.descendants().find(d => d.data.id === 'rais' && d.depth === 3 && d.parent?.data.id === 'dummy-2');

    if (raisSibling && juminahSibling && raisMain) {
      const mergeLinks = [
        { source: raisSibling, target: raisMain, type: 'rais' },
        { source: juminahSibling, target: raisMain, type: 'juminah' }
      ];

      g.selectAll('.merge-link')
        .data(mergeLinks)
        .enter()
        .append('path')
        .attr('class', 'merge-link')
        .attr('fill', 'none')
        .attr('stroke', '#d1d5db')
        .attr('stroke-width', 2)
        .attr('d', (d: any) => {
          const sX = d.source.x;
          const sY = d.source.y + 45;
          // Rais is on the left (-70), Juminah is on the right (+70)
          const tX = d.type === 'rais' ? d.target.x - 70 : d.target.x + 70;
          const tY = d.target.y - 80;
          
          const midY = (sY + tY) / 2;
          
          return `M${sX},${sY}
                  C${sX},${midY} ${tX},${midY} ${tX},${tY}`;
        });
    }

    // Draw nodes
    const node = g.selectAll('.node')
      .data(root.descendants().filter(d => 
        d.data.id !== 'virtual-root' && 
        !d.data.id.startsWith('dummy-')
      )) // Hide virtual root and dummy nodes
      .enter()
      .append('g')
      .attr('class', 'node')
      .attr('transform', (d: any) => `translate(${d.x},${d.y})`);

    // Node Container
    node.each(function(d: any) {
      const gNode = d3.select(this);
      const person = d.data;
      const hasSpouse = !!person.spouse;

      // Node dimensions
      const avatarSize = 75;
      const tagWidth = 110;
      const tagHeight = 35;

      // Draw main person card
      const drawCard = (p: Person, offset: number, isSpouse: boolean = false) => {
        const card = gNode.append('g')
          .attr('transform', `translate(${offset}, 0)`)
          .on('click', (e) => {
            e.stopPropagation();
            onNodeClick(p);
          })
          .on('touchstart', function(e) {
            const timer = setTimeout(() => {
              onLongPress(p);
            }, 600);
            d3.select(this).on('touchend', () => clearTimeout(timer));
            d3.select(this).on('touchmove', () => clearTimeout(timer));
          });

        const genderColor = p.gender === 'male' ? '#3b82f6' : '#f472b6';

        // Avatar Border
        card.append('circle')
          .attr('cx', 0)
          .attr('cy', -40)
          .attr('r', avatarSize / 2 + 3)
          .attr('fill', 'none')
          .attr('stroke', genderColor)
          .attr('stroke-width', 3);

        // Avatar ClipPath
        const clipId = `clip-${p.id}`;
        card.append('clipPath')
          .attr('id', clipId)
          .append('circle')
          .attr('cx', 0)
          .attr('cy', -40)
          .attr('r', avatarSize / 2);

        const isAncestor = ['dukri', 'tini', 'ahmad', 'tarmah'].includes(p.id);

        if (isAncestor) {
          // Display "Canggah" text for top-level ancestors
          card.append('circle')
            .attr('cx', 0)
            .attr('cy', -40)
            .attr('r', avatarSize / 2)
            .attr('fill', 'white');

          card.append('text')
            .attr('x', 0)
            .attr('y', -40)
            .attr('dy', '.35em')
            .attr('text-anchor', 'middle')
            .attr('font-size', '10px')
            .attr('font-weight', '900')
            .attr('fill', genderColor)
            .text('CANGGAH');
        } else if (isSpouse) {
          // Display "SUAMI" or "ISTRI" text for spouses
          card.append('circle')
            .attr('cx', 0)
            .attr('cy', -40)
            .attr('r', avatarSize / 2)
            .attr('fill', 'white');

          card.append('text')
            .attr('x', 0)
            .attr('y', -40)
            .attr('dy', '.35em')
            .attr('text-anchor', 'middle')
            .attr('font-size', '10px')
            .attr('font-weight', '900')
            .attr('fill', genderColor)
            .text(p.gender === 'male' ? 'SUAMI' : 'ISTRI');
        } else if (p.birthOrder) {
          // Display birth order text
          card.append('circle')
            .attr('cx', 0)
            .attr('cy', -40)
            .attr('r', avatarSize / 2)
            .attr('fill', 'white');

          card.append('text')
            .attr('x', 0)
            .attr('y', -40)
            .attr('dy', '.35em')
            .attr('text-anchor', 'middle')
            .attr('font-size', '12px')
            .attr('font-weight', '900')
            .attr('fill', genderColor)
            .text(p.birthOrder);
        } else {
          // Fallback to photo or seed image
          card.append('image')
            .attr('xlink:href', p.photo || `https://picsum.photos/seed/${p.name}/200`)
            .attr('x', -avatarSize / 2)
            .attr('y', -40 - avatarSize / 2)
            .attr('width', avatarSize)
            .attr('height', avatarSize)
            .attr('clip-path', `url(#${clipId})`)
            .attr('preserveAspectRatio', 'xMidYMid slice')
            .attr('filter', p.isDeceased ? 'grayscale(100%) opacity(0.8)' : null);
        }

        // Name Tag Background
        card.append('rect')
          .attr('x', -tagWidth / 2)
          .attr('y', 10)
          .attr('width', tagWidth)
          .attr('height', tagHeight)
          .attr('rx', 6)
          .attr('fill', genderColor)
          .attr('filter', 'drop-shadow(0 2px 4px rgba(0,0,0,0.1))');

        // Deceased Sash
        if (p.isDeceased) {
          card.append('line')
            .attr('x1', tagWidth / 2 - 20)
            .attr('y1', 10)
            .attr('x2', tagWidth / 2)
            .attr('y2', 30)
            .attr('stroke', 'black')
            .attr('stroke-width', 8);
        }

        // Name Text (Wrapping)
        const nameText = card.append('text')
          .attr('x', 0)
          .attr('y', 28)
          .attr('text-anchor', 'middle')
          .attr('font-size', '10px')
          .attr('font-weight', 'bold')
          .attr('fill', 'white')
          .style('pointer-events', 'none');

        const maxCharsPerLine = 14;
        const nameParts = p.name.split(' ');
        let currentLine = '';
        const lines = [];

        nameParts.forEach(part => {
          if ((currentLine + part).length > maxCharsPerLine) {
            lines.push(currentLine.trim());
            currentLine = part + ' ';
          } else {
            currentLine += part + ' ';
          }
        });
        lines.push(currentLine.trim());

        if (lines.length > 1) {
          nameText.attr('y', 22);
          lines.slice(0, 2).forEach((line, i) => {
            nameText.append('tspan')
              .attr('x', 0)
              .attr('dy', i === 0 ? 0 : '1.1em')
              .text(line);
          });
        } else {
          nameText.text(p.name);
        }
      };

      if (hasSpouse) {
        const spouseOffset = 70; // Fixed offset for spouse
        const avatarRadius = avatarSize / 2 + 3;
        
        // Marriage line (connecting avatars)
        const lineStart = -spouseOffset + avatarRadius;
        const lineEnd = spouseOffset - avatarRadius;
        
        gNode.append('line')
          .attr('x1', lineStart)
          .attr('y1', -40)
          .attr('x2', lineEnd)
          .attr('y2', -40)
          .attr('stroke', '#d1d5db')
          .attr('stroke-width', 2);

        // Heart Emoji
        gNode.append('text')
          .attr('x', 0)
          .attr('y', -35)
          .attr('text-anchor', 'middle')
          .attr('font-size', '14px')
          .text('❤️');

        drawCard(person, -spouseOffset, false);
        drawCard(person.spouse!, spouseOffset, true);
      } else {
        drawCard(person, 0, false);
      }
    });

  }, [persons, onNodeClick, onLongPress]);

  return (
    <div ref={containerRef} className="w-full h-full bg-neutral-50 cursor-grab active:cursor-grabbing">
      <svg ref={svgRef} className="w-full h-full" />
      
      {/* Zoom Controls Overlay */}
      <div className="absolute bottom-6 right-6 flex flex-col gap-2">
        <button className="w-10 h-10 bg-white rounded-full shadow-lg flex items-center justify-center text-neutral-600 active:scale-90 transition-transform">
          <span className="text-xl font-bold">+</span>
        </button>
        <button className="w-10 h-10 bg-white rounded-full shadow-lg flex items-center justify-center text-neutral-600 active:scale-90 transition-transform">
          <span className="text-xl font-bold">-</span>
        </button>
      </div>

      {/* Legend */}
      <div className="absolute top-4 left-4 bg-white/80 backdrop-blur-sm p-3 rounded-2xl shadow-sm border border-neutral-100 flex flex-col gap-2">
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-full bg-blue-500" />
          <span className="text-[10px] font-bold text-neutral-500 uppercase tracking-wider">Laki-laki</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-full bg-pink-500" />
          <span className="text-[10px] font-bold text-neutral-500 uppercase tracking-wider">Perempuan</span>
        </div>
      </div>
    </div>
  );
}
