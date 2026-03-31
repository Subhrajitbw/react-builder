# Drag and Drop Implementation Walkthrough

## What was implemented
The `@dnd-kit/core` library was integrated to allow dragging components from the component library sidebar and dropping them onto the central canvas to visually build the layout.
- Wrapped the entire EditorShell in `<DndContext>` to coordinate drag operations across the view.
- Changed the HTML5 native `draggable` setup on the sidebar components ([ComponentCard](file:///Users/subhrajitbhowmik/Documents/Projects/react-builder/apps/editor/src/components/EditorShell.tsx#34-86)) to use `useDraggable` with unique IDs and structured payload data (`manifest`).
- Added a `useDroppable` target onto the central canvas area.
- Wired up the `onDragEnd` event to listen for successful drops on the canvas. When a drop occurs, it takes the component's manifest, generates the default properties needed, and explicitly adds the node to the `EditorStore`'s state tree via [addNode()](file:///Users/subhrajitbhowmik/Documents/Projects/react-builder/packages/core/src/types/EditorState.ts#9-10).
- Added the `@builder/renderer` module as a dependency and integrated the [renderTree](file:///Users/subhrajitbhowmik/Documents/Projects/react-builder/packages/renderer/src/index.ts#127-139) function to dynamically output the exact visual representation of the updated JSON configuration tree live on the Canvas.

## Results
- Dragging components like `Typography` or `Button` from the sidebar over the canvas area now highlights the droppable zone.
- Releasing the mouse button triggers an immediate state update.
- The `EditorStore` seamlessly registers the component hierarchy.
- The Canvas renders the new layout instantly using `@builder/renderer`.
