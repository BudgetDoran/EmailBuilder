// EmailBuilder.jsx
import React, { useState } from "react";
import {
  DndContext,
  useDraggable,
  useDroppable,
  PointerSensor,
  useSensor,
  useSensors,
  DragOverlay,
  closestCenter,
  rectIntersection,
  pointerWithin
} from "@dnd-kit/core";
import { SortableContext, useSortable, arrayMove } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import {
  AppBar, Toolbar, Typography, Switch, FormControlLabel,
  CssBaseline, TextField, Button, Box, IconButton, Paper
} from "@mui/material";
import { createTheme, ThemeProvider } from "@mui/material/styles";
import DragIndicatorIcon from "@mui/icons-material/DragIndicator";

// ------------------- Constants -------------------
const PALETTE = [
  { id: "header", label: "Header" },
  { id: "hero", label: "Hero" },
  { id: "promo", label: "Promotion" },
  { id: "twoColumn", label: "Two Column" },
  { id: "footer", label: "Footer" }
];

const DEFAULTS = {
  header: { 
    logoUrl: "https://www.svgrepo.com/show/508699/landscape-placeholder.svg", 
    welcomeText: "Welcome to our Sample Email" 
  },
  hero: { heroImage: "https://www.svgrepo.com/show/508699/landscape-placeholder.svg" },
  promo: { 
    promoText: "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Morbi ut augue rutrum, vehicula sapien quis, luctus orci. Cras eleifend bibendum.", 
    promoLinkText: "Learn More", 
    promoLinkUrl: "#" 
  },
  twoColumn: {
    col1Image: "https://www.svgrepo.com/show/508699/landscape-placeholder.svg", 
    col1Heading: "Heading 1", 
    col1Text: "Lorem ipsum...",
    col2Image: "https://www.svgrepo.com/show/508699/landscape-placeholder.svg", 
    col2Heading: "Heading 2", 
    col2Text: "Lorem ipsum..."
  },
  footer: { footerTerms: "Terms", footerTermsUrl: "#", footerUnsub: "Unsubscribe", footerUnsubUrl: "#" }
};

const TEMPLATES = {
  header: (v) => `<div class="header"><img src="${v.logoUrl}" alt="Logo"/><h2>${v.welcomeText}</h2></div>`,
  hero: (v) => `<div class="hero"><img src="${v.heroImage}" alt="Hero"/></div>`,
  promo: (v) => `<div class="promotion"><p>${v.promoText}</p><a href="${v.promoLinkUrl}">${v.promoLinkText}</a></div>`,
  twoColumn: (v) => `
    <div class="two-column">
      <div class="column"><img src="${v.col1Image}" /><h3>${v.col1Heading}</h3><p>${v.col1Text}</p></div>
      <div class="column"><img src="${v.col2Image}" /><h3>${v.col2Heading}</h3><p>${v.col2Text}</p></div>
    </div>`,
  footer: (v) => `<div class="footer"><a href="${v.footerTermsUrl}">${v.footerTerms}</a> | <a href="${v.footerUnsubUrl}">${v.footerUnsub}</a></div>`
};

const DEFAULT_LAYOUT = ["header","hero","promo","twoColumn","footer"];

// ------------------- DnD Collision -------------------
const collisionDetectionStrategy = (args) => {
  const pointer = pointerWithin(args);
  if (pointer?.length) return pointer;
  const rects = rectIntersection(args);
  if (rects?.length) return rects;
  return closestCenter(args);
};

// ------------------- Components -------------------
const PaletteItem = ({ id, label }) => {
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({ id: `palette-${id}` });
  return (
    <Paper
      ref={setNodeRef}
      {...attributes}
      {...listeners}
      elevation={isDragging ? 6 : 1}
      sx={{ p: 1, mb: 1, display: "flex", alignItems: "center", gap: 1, cursor: "grab", userSelect: "none" }}
    >
      <DragIndicatorIcon fontSize="small" />
      <Typography variant="body2">{label}</Typography>
    </Paper>
  );
};

const CanvasCard = ({ uniqueId, baseId, index, onSelect, selected, onRemove }) => {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: uniqueId });
  return (
    <Paper
      ref={setNodeRef}
      {...attributes}
      elevation={selected ? 6 : 1}
      sx={{
        transform: transform ? CSS.Transform.toString(transform) : undefined,
        transition,
        opacity: isDragging ? 0.65 : 1,
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        border: selected ? "2px solid #1976d2" : "1px solid #ddd",
        p: 1,
        mb: 1
      }}
      onClick={() => onSelect(uniqueId)}
    >
      <Box sx={{ display: "flex", alignItems: "center", gap: 1, flex: 1 }}>
        <div {...listeners} style={{ cursor: "grab", display: "flex", alignItems: "center" }}>
          <IconButton size="small"><DragIndicatorIcon fontSize="small" /></IconButton>
        </div>
        <div>
          <Typography variant="body2" sx={{ fontWeight: 600 }}>{baseId}</Typography>
          <Typography variant="caption" color="text.secondary">{uniqueId}</Typography>
        </div>
      </Box>
      <Button
        size="small"
        color="error"
        variant="outlined"
        onClick={(e) => { e.stopPropagation(); onRemove(index); }}
      >
        Remove
      </Button>
    </Paper>
  );
};

const BlockEditor = ({ baseId, values, onChange }) => {
  if (!baseId) return <Typography variant="body2">Select a block to edit its fields.</Typography>;
  const v = values || {};
  const handle = (field) => (e) => onChange(field, e.target.value);

  const fieldMap = {
    header: [
      { label: "Logo URL", value: v.logoUrl, field: "logoUrl" },
      { label: "Welcome Text", value: v.welcomeText, field: "welcomeText" }
    ],
    hero: [{ label: "Hero Image URL", value: v.heroImage, field: "heroImage" }],
    promo: [
      { label: "Promo Text", value: v.promoText, field: "promoText", multiline: true },
      { label: "Promo Link Text", value: v.promoLinkText, field: "promoLinkText" },
      { label: "Promo Link URL", value: v.promoLinkUrl, field: "promoLinkUrl" }
    ],
    twoColumn: [
      { label: "Column 1 Image", value: v.col1Image, field: "col1Image" },
      { label: "Column 1 Heading", value: v.col1Heading, field: "col1Heading" },
      { label: "Column 1 Text", value: v.col1Text, field: "col1Text", multiline: true },
      { label: "Column 2 Image", value: v.col2Image, field: "col2Image" },
      { label: "Column 2 Heading", value: v.col2Heading, field: "col2Heading" },
      { label: "Column 2 Text", value: v.col2Text, field: "col2Text", multiline: true }
    ],
    footer: [
      { label: "Terms Text", value: v.footerTerms, field: "footerTerms" },
      { label: "Terms URL", value: v.footerTermsUrl, field: "footerTermsUrl" },
      { label: "Unsubscribe Text", value: v.footerUnsub, field: "footerUnsub" },
      { label: "Unsubscribe URL", value: v.footerUnsubUrl, field: "footerUnsubUrl" }
    ]
  };

  return (
    <>
      {fieldMap[baseId]?.map(f => (
        <TextField
          key={f.field}
          fullWidth
          multiline={f.multiline || false}
          label={f.label}
          value={f.value || ""}
          margin="dense"
          onChange={handle(f.field)}
        />
      ))}
    </>
  );
};

// ------------------- Main Component -------------------
export default function EmailBuilder() {
  // -------- States --------
  const [isMobileView, setIsMobileView] = useState(false);
  const [darkMode, setDarkMode] = useState(false);
  const [showHtmlEditor, setShowHtmlEditor] = useState(false);
  const [customHtml, setCustomHtml] = useState("");

  const [dropZone, setDropZone] = useState(() =>
    DEFAULT_LAYOUT.map(baseId => ({ baseId, uniqueId: `${baseId}_1` }))
  );
  const [itemCounts, setItemCounts] = useState(() =>
    DEFAULT_LAYOUT.reduce((acc, b) => ({ ...acc, [b]: 1 }), {})
  );
  const [values, setValues] = useState(() =>
    Object.fromEntries(DEFAULT_LAYOUT.map(b => [`${b}_1`, { ...DEFAULTS[b] }]))
  );
  const [selectedId, setSelectedId] = useState(null);
  const [activeDragId, setActiveDragId] = useState(null);

  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 5 } }));
  const theme = createTheme({ palette: { mode: darkMode ? "dark" : "light" } });

  // -------- Handlers --------
  const createBlock = (baseId, idx = null) => {
    const newCount = (itemCounts[baseId] || 0) + 1;
    const uniqueId = `${baseId}_${newCount}`;
    setItemCounts(c => ({ ...c, [baseId]: newCount }));
    setValues(v => ({ ...v, [uniqueId]: { ...(DEFAULTS[baseId] || {}) } }));
    setDropZone(items => {
      const copy = [...items];
      if (idx === null) copy.push({ baseId, uniqueId });
      else copy.splice(idx, 0, { baseId, uniqueId });
      return copy;
    });
    setSelectedId(uniqueId);
  };

  const handleValueChange = (uid, field, val) =>
    setValues(prev => ({ ...prev, [uid]: { ...(prev[uid] || {}), [field]: val } }));

  const removeByIndex = (idx) => {
    if (dropZone.length === 1) return alert("Canvas must have at least one block!");
    const uid = dropZone[idx]?.uniqueId;
    setDropZone(items => items.filter((_, j) => j !== idx));
    if (uid) setValues(prev => { const c = { ...prev }; delete c[uid]; return c; });
    if (selectedId === uid) setSelectedId(null);
  };

  const resetLayout = () => {
    setDropZone(DEFAULT_LAYOUT.map(b => ({ baseId: b, uniqueId: `${b}_1` })));
    setItemCounts(DEFAULT_LAYOUT.reduce((acc, b) => ({ ...acc, [b]: 1 }), {}));
    setValues(Object.fromEntries(DEFAULT_LAYOUT.map(b => [`${b}_1`, { ...DEFAULTS[b] }])));
    setSelectedId(null);
  };

  const generateBodyHtml = () =>
    dropZone.map(({ baseId, uniqueId }) => TEMPLATES[baseId]?.(values[uniqueId] || DEFAULTS[baseId]) || "").join("\n");

  const generateFullHtml = () => `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="UTF-8">
      <style>
        body { font-family: Arial, sans-serif; margin:0; padding:0; background:#fff; }
        .container { max-width: 600px; margin: 0 auto; background: #fff; border-top: 1.2em solid #E4004B; padding-bottom: 20px; }
        .header { text-align: center; padding: 10px 0; }
        .header img { max-width: 25%; height:auto; display:block; margin: 1em auto 0.5em; }
        .hero img { width:100%; height:auto; display:block; }
        .promotion { padding: 1.5em; font-size:1rem; line-height:1.6; text-align:justify; background:#f9f9f9; border-radius:8px; margin:1em; }
        .two-column { display:flex; flex-wrap:wrap; gap:2%; padding:1.5em; }
        .column { flex: 1 1 48%; text-align:center; }
        .column img { width:100%; height:auto; background:#ccc; }
        .column h3 { color:#E4004B; margin:0.5em 0; font-size:1.2rem; }
        .footer { background:#333; color:#fff; text-align:center; font-size:0.9rem; padding:1em; }
        .footer a { color:#fff; margin:0 0.5em; text-decoration:none; }
        @media (max-width:600px) { .two-column { flex-direction:column; } .column { flex:1 1 100%; margin-bottom:1em; } .header img { max-width:40%; } }
      </style>
    </head>
    <body>
      <div class="container">
        ${generateBodyHtml()}
      </div>
    </body>
    </html>`;

  const generateOneLine = () => (customHtml || generateFullHtml()).replace(/\n/g, "").replace(/\s+/g, " ").replace(/"/g, '\\"').trim();

  const handleCopyOneLine = async () => {
    try { await navigator.clipboard.writeText(generateOneLine()); alert("Copied!"); } 
    catch { alert("Copy failed"); }
  };

  // -------- Drag Handlers --------
  const onDragStart = (event) => setActiveDragId(String(event.active?.id ?? ""));
  const onDragCancel = () => setActiveDragId(null);

  const onDragEnd = ({ active, over }) => {
    setActiveDragId(null);
    if (!over) return;

    const activeId = String(active.id);
    const overId = String(over.id);

    // Palette → Canvas
    if (activeId.startsWith("palette-")) {
      const baseId = activeId.replace("palette-", "");
      const index = dropZone.findIndex(d => d.uniqueId === overId);
      createBlock(baseId, index >= 0 ? index : null);
      return;
    }

    // Canvas reordering
    if (!activeId.startsWith("palette-") && !overId.startsWith("palette-")) {
      const oldIndex = dropZone.findIndex(d => d.uniqueId === activeId);
      const newIndex = dropZone.findIndex(d => d.uniqueId === overId);
      if (oldIndex !== -1 && newIndex !== -1 && oldIndex !== newIndex)
        setDropZone(items => arrayMove(items, oldIndex, newIndex));
      return;
    }

    // Remove
    if (overId === "remove" && !activeId.startsWith("palette-")) {
      removeByIndex(dropZone.findIndex(d => d.uniqueId === activeId));
    }
  };

  const selectedBlock = dropZone.find(d => d.uniqueId === selectedId);
  const selectedBaseId = selectedBlock?.baseId;
  const selectedValues = selectedId ? values[selectedId] : null;

  const { setNodeRef: setCanvasRef, isOver } = useDroppable({ id: "canvas" });
  const { setNodeRef: setRemoveRef, isOver: isOverRemove } = useDroppable({ id: "remove" });

  const previewStyle = { width: isMobileView ? 412 : "100%", maxWidth: isMobileView ? 412 : "100%", minHeight: 500, border: "1px solid #ccc", padding: 5, overflow: "visible", boxShadow: "0 0 10px rgba(0,0,0,0.12)", borderRadius: 10, backgroundColor: "#fff" };

  // -------- Render --------
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <AppBar position="static" color="error">
        <Toolbar>
          <Typography variant="h6" sx={{ flexGrow: 1 }}>✉️ Modular Email Builder</Typography>
        </Toolbar>
      </AppBar>

      <Box sx={{ p: 2 }}>
        <DndContext sensors={sensors} onDragStart={onDragStart} onDragEnd={onDragEnd} onDragCancel={onDragCancel} collisionDetection={collisionDetectionStrategy}>
          <Box sx={{ display: "grid", gridTemplateColumns: "280px 1fr 2fr", gap: 2 }}>

            {/* LEFT: Palette + Editor */}
            <Paper sx={{ p: 2, height: "calc(100vh - 128px)", overflowY: "auto" }}>
              <Typography variant="subtitle1" sx={{ mb: 1 }}>Palette</Typography>
              {PALETTE.map(p => <PaletteItem key={p.id} {...p} />)}
              <Box sx={{ mt: 2 }}>
                <Typography variant="subtitle1">Block Editor</Typography>
                <Box sx={{ mt: 1 }}>
                  <BlockEditor baseId={selectedBaseId} values={selectedValues} onChange={(f, v) => handleValueChange(selectedId, f, v)} />
                </Box>
                <Box sx={{ mt: 2, display: "flex", gap: 1 }}>
                  <Button variant="contained" onClick={() => createBlock("header")}>Add Header</Button>
                  <Button variant="outlined" onClick={resetLayout}>Reset</Button>
                </Box>
              </Box>
            </Paper>

            {/* CENTER: Canvas */}
            <Paper sx={{ p: 2, height: "calc(100vh - 128px)", overflowY: "auto" }}>
              <Typography variant="subtitle1" sx={{ mb: 1 }}>Canvas</Typography>
              <div
                ref={setCanvasRef}
                id="canvas"
                style={{
                  minHeight: 400,
                  border: isOver ? "2px dashed #1976d2" : "2px dashed #ccc",
                  borderRadius: 8,
                  padding: 16,
                  background: isOver ? "#e3f2fd" : "#fafafa",
                  transition: "background 0.2s, border 0.2s"
                }}
              >
                <SortableContext items={dropZone.map(d => d.uniqueId)}>
                  {dropZone.map((block, idx) => (
                    <CanvasCard key={block.uniqueId} {...block} index={idx} selected={selectedId === block.uniqueId} onSelect={setSelectedId} onRemove={removeByIndex} />
                  ))}
                </SortableContext>
              </div>
              <Box sx={{ mt: 2 }}>
                <Paper ref={setRemoveRef} sx={{ p: 1, textAlign: "center", border: isOverRemove ? "2px solid red" : "2px dashed #ccc", borderRadius: 1 }}>Drag Here to Remove</Paper>
              </Box>
            </Paper>

            {/* RIGHT: Preview */}
            <Paper sx={{ p: 2, height: "calc(100vh - 128px)", overflowY: "auto" }}>
              <Typography variant="subtitle1" sx={{ mb: 1 }}>Preview</Typography>
              <FormControlLabel control={<Switch checked={isMobileView} onChange={() => setIsMobileView(p => !p)} />} label={isMobileView ? "Mobile" : "Desktop"} sx={{ mr: 2 }} />
              <Box sx={previewStyle} dangerouslySetInnerHTML={{ __html: generateFullHtml() }} />
              <Box sx={{ mt: 2, display: "flex", gap: 1 }}>
                <Button variant="contained" onClick={() => setShowHtmlEditor(s => !s)}>{showHtmlEditor ? "Close HTML" : "Open HTML"}</Button>
                <Button variant="outlined" onClick={handleCopyOneLine}>Copy One-line HTML</Button>
              </Box>
              {showHtmlEditor && (
                <TextField fullWidth multiline minRows={10} value={customHtml || generateFullHtml()} onChange={(e) => setCustomHtml(e.target.value)} sx={{ mt: 2 }} />
              )}
            </Paper>

          </Box>

          <DragOverlay>
            {activeDragId && activeDragId.startsWith("palette-") && (
              <Paper sx={{ p: 1, border: "1px solid #1976d2", background: "#e3f2fd" }}>
                {activeDragId.replace("palette-", "")}
              </Paper>
            )}
          </DragOverlay>
        </DndContext>
      </Box>
    </ThemeProvider>
  );
}
