// Draws icon.png (1024x1024). Run: osascript -l JavaScript make-icon.js
ObjC.import('AppKit');
function run() {
  const S = 1024, rep = $.NSBitmapImageRep.alloc.initWithBitmapDataPlanesPixelsWidePixelsHighBitsPerSampleSamplesPerPixelHasAlphaIsPlanarColorSpaceNameBytesPerRowBitsPerPixel(null, S, S, 8, 4, true, false, $.NSDeviceRGBColorSpace, 0, 0);
  $.NSGraphicsContext.saveGraphicsState;
  $.NSGraphicsContext.setCurrentContext($.NSGraphicsContext.graphicsContextWithBitmapImageRep(rep));
  const rect = $.NSMakeRect(100, 100, 824, 824);
  const bg = $.NSBezierPath.bezierPathWithRoundedRectXRadiusYRadius(rect, 185, 185);
  const grad = $.NSGradient.alloc.initWithColors($([
    $.NSColor.colorWithSRGBRedGreenBlueAlpha(1.0, 0.42, 0.35, 1),
    $.NSColor.colorWithSRGBRedGreenBlueAlpha(0.98, 0.25, 0.55, 1),
    $.NSColor.colorWithSRGBRedGreenBlueAlpha(0.38, 0.35, 0.98, 1)]));
  grad.drawInBezierPathAngle(bg, -45);
  const cfg = $.NSImageSymbolConfiguration.configurationWithPointSizeWeightScale(430, 6, 2)
    .configurationByApplyingConfiguration($.NSImageSymbolConfiguration.configurationWithHierarchicalColor($.NSColor.whiteColor));
  const sym = $.NSImage.imageWithSystemSymbolNameAccessibilityDescription('eyedropper.full', $()).imageWithSymbolConfiguration(cfg);
  const sz = sym.size;
  sym.drawInRectFromRectOperationFraction($.NSMakeRect((S - sz.width) / 2, (S - sz.height) / 2, sz.width, sz.height), $.NSZeroRect, 2, 1);
  $.NSGraphicsContext.restoreGraphicsState;
  rep.representationUsingTypeProperties(4, $()).writeToFileAtomically('icon.png', true);
}
