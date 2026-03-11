import { classifyFonts, type ClassifiedFont } from './classifier';

figma.showUI(__html__, { width: 320, height: 400 });

// Send selection state to UI
function sendSelectionState() {
  const selection = figma.currentPage.selection;
  const frame = selection.length === 1 && selection[0].type === 'FRAME' ? selection[0] : null;

  figma.ui.postMessage({
    type: 'selection-change',
    hasFrame: !!frame,
    frameName: frame?.name ?? null,
  });
}

figma.on('selectionchange', sendSelectionState);
sendSelectionState();

// Cache classified fonts so UI can show groups before generating
let cachedGroups: Map<string, ClassifiedFont[]> | null = null;
let cachedFamilyStyles: Map<string, Set<string>> | null = null;

async function loadAndClassifyFonts() {
  const availableFonts = await figma.listAvailableFontsAsync();

  // Dedupe by family
  const familySet = new Set<string>();
  const families: string[] = [];
  const familyStyles = new Map<string, Set<string>>();

  for (const f of availableFonts) {
    if (!familySet.has(f.fontName.family)) {
      familySet.add(f.fontName.family);
      families.push(f.fontName.family);
    }
    if (!familyStyles.has(f.fontName.family)) {
      familyStyles.set(f.fontName.family, new Set());
    }
    familyStyles.get(f.fontName.family)!.add(f.fontName.style);
  }

  cachedFamilyStyles = familyStyles;
  cachedGroups = classifyFonts(families);

  // Send groups to UI
  const groupSummary: { key: string; count: number }[] = [];
  for (const [key, fonts] of cachedGroups) {
    groupSummary.push({ key, count: fonts.length });
  }

  figma.ui.postMessage({ type: 'font-groups', groups: groupSummary });
}

// Load fonts on startup
loadAndClassifyFonts();

figma.ui.onmessage = async (msg) => {
  if (msg.type === 'make-in-all-fonts') {
    const selection = figma.currentPage.selection;
    if (selection.length !== 1 || selection[0].type !== 'FRAME') {
      figma.notify('Please select a frame first.');
      return;
    }

    const sourceFrame = selection[0] as FrameNode;
    const textNodes = sourceFrame.findAll(n => n.type === 'TEXT') as TextNode[];
    if (textNodes.length === 0) {
      figma.notify('No text layers found in the selected frame.');
      return;
    }

    if (!cachedGroups || !cachedFamilyStyles) {
      figma.ui.postMessage({ type: 'status', message: 'Loading fonts...' });
      await loadAndClassifyFonts();
    }

    const selectedGroupKeys: string[] = msg.selectedGroups;
    const groups = cachedGroups!;
    const familyStyles = cachedFamilyStyles!;

    // Collect fonts to generate
    const fontsToGenerate: { family: string; groupKey: string }[] = [];
    for (const [key, fonts] of groups) {
      if (selectedGroupKeys.includes(key)) {
        for (const f of fonts) {
          fontsToGenerate.push({ family: f.family, groupKey: key });
        }
      }
    }

    if (fontsToGenerate.length === 0) {
      figma.notify('No groups selected.');
      return;
    }

    const total = fontsToGenerate.length;
    figma.ui.postMessage({ type: 'status', message: `Generating ${total} frames...` });

    // Grid config
    const gap = 40;
    const labelHeight = 60;
    const frameW = sourceFrame.width;
    const frameH = sourceFrame.height;

    // Group fonts by their group key for clustered layout
    const groupedFonts = new Map<string, string[]>();
    for (const f of fontsToGenerate) {
      if (!groupedFonts.has(f.groupKey)) {
        groupedFonts.set(f.groupKey, []);
      }
      groupedFonts.get(f.groupKey)!.push(f.family);
    }

    // Start placing clusters
    let clusterY = sourceFrame.y;
    const startX = sourceFrame.x + frameW + gap * 3;
    let created = 0;

    // Load font for section labels
    await figma.loadFontAsync({ family: 'Inter', style: 'Bold' }).catch(() =>
      figma.loadFontAsync({ family: 'Arial', style: 'Bold' }).catch(() =>
        figma.loadFontAsync({ family: 'Helvetica', style: 'Bold' })
      )
    );
    // Also load regular for frame labels
    await figma.loadFontAsync({ family: 'Inter', style: 'Regular' }).catch(() =>
      figma.loadFontAsync({ family: 'Arial', style: 'Regular' }).catch(() =>
        figma.loadFontAsync({ family: 'Helvetica', style: 'Regular' })
      )
    );

    let labelFont: FontName = { family: 'Inter', style: 'Bold' };
    let labelFontRegular: FontName = { family: 'Inter', style: 'Regular' };
    // Verify Inter is available, fallback
    try {
      await figma.loadFontAsync(labelFont);
    } catch {
      labelFont = { family: 'Arial', style: 'Bold' };
      labelFontRegular = { family: 'Arial', style: 'Regular' };
      try { await figma.loadFontAsync(labelFont); } catch {
        labelFont = { family: 'Helvetica', style: 'Bold' };
        labelFontRegular = { family: 'Helvetica', style: 'Regular' };
      }
    }

    for (const [groupKey, families] of groupedFonts) {
      // Create section label
      const sectionLabel = figma.createText();
      sectionLabel.fontName = labelFont;
      sectionLabel.characters = groupKey;
      sectionLabel.fontSize = 32;
      sectionLabel.x = startX;
      sectionLabel.y = clusterY;
      sectionLabel.fills = [{ type: 'SOLID', color: { r: 0.4, g: 0.4, b: 0.4 } }];

      // Count label for section
      const countLabel = figma.createText();
      countLabel.fontName = labelFontRegular;
      countLabel.characters = `${families.length} fonts`;
      countLabel.fontSize = 16;
      countLabel.x = startX;
      countLabel.y = clusterY + 40;
      countLabel.fills = [{ type: 'SOLID', color: { r: 0.6, g: 0.6, b: 0.6 } }];

      clusterY += labelHeight + gap;

      // Grid for this group
      const cols = Math.min(Math.ceil(Math.sqrt(families.length)), 10);

      for (let i = 0; i < families.length; i++) {
        const family = families[i];
        const styles = familyStyles.get(family)!;

        const clone = sourceFrame.clone();
        clone.name = family;

        const col = i % cols;
        const row = Math.floor(i / cols);
        clone.x = startX + col * (frameW + gap);
        clone.y = clusterY + row * (frameH + gap + 20); // extra 20 for name label

        // Add font name label below each frame
        const nameLabel = figma.createText();
        nameLabel.fontName = labelFontRegular;
        nameLabel.characters = family;
        nameLabel.fontSize = 11;
        nameLabel.x = clone.x;
        nameLabel.y = clone.y + frameH + 4;
        nameLabel.fills = [{ type: 'SOLID', color: { r: 0.5, g: 0.5, b: 0.5 } }];

        // Update all text in clone
        const cloneTexts = clone.findAll(n => n.type === 'TEXT') as TextNode[];
        for (const textNode of cloneTexts) {
          const currentFont = textNode.fontName;
          if (currentFont === figma.mixed) continue;

          let targetStyle = currentFont.style;
          if (!styles.has(targetStyle)) {
            targetStyle = styles.has('Regular') ? 'Regular' : styles.values().next().value!;
          }

          try {
            await figma.loadFontAsync({ family, style: targetStyle });
            textNode.fontName = { family, style: targetStyle };
          } catch {
            // Skip if font can't load
          }
        }

        created++;
        if (created % 50 === 0) {
          figma.ui.postMessage({
            type: 'status',
            message: `Generated ${created}/${total} frames...`,
          });
        }
      }

      // Move clusterY past this grid
      const rows = Math.ceil(families.length / cols);
      clusterY += rows * (frameH + gap + 20) + gap * 2;
    }

    figma.ui.postMessage({ type: 'status', message: null });
    figma.ui.postMessage({ type: 'done', count: created });
    figma.notify(`Created ${created} font variations in ${groupedFonts.size} groups!`);
  }
};
