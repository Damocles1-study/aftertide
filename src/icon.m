#import <Cocoa/Cocoa.h>
int main(int argc, char **argv){@autoreleasepool {
 for(int size=16;size<=512;size*=2)for(int scale=1;scale<=2;scale++){
    int n=size*scale;
    NSBitmapImageRep *bitmap=[[NSBitmapImageRep alloc] initWithBitmapDataPlanes:NULL pixelsWide:n pixelsHigh:n bitsPerSample:8 samplesPerPixel:4 hasAlpha:YES isPlanar:NO colorSpaceName:NSDeviceRGBColorSpace bytesPerRow:0 bitsPerPixel:0];
    NSGraphicsContext.currentContext=[NSGraphicsContext graphicsContextWithBitmapImageRep:bitmap];
    NSAffineTransform *m=[NSAffineTransform transform];[m scaleBy:n/1024.];[m concat];
    NSBezierPath *path=[NSBezierPath bezierPathWithRoundedRect:NSMakeRect(84,84,856,856) xRadius:191 yRadius:191];
    [path addClip];
    [[NSColor colorWithRed:.99 green:.91 blue:.77 alpha:1] setFill];[path fill];
    [[NSColor colorWithRed:.84 green:.21 blue:.1 alpha:1] setFill];
    [[NSBezierPath bezierPathWithOvalInRect:NSMakeRect(272,328,480,480)] fill];
    [[NSColor colorWithRed:.12 green:.13 blue:.12 alpha:1] setFill];
    for(int i=0;i<3;i++){
       CGFloat y=440-i*127;
       NSBezierPath *wave=[NSBezierPath bezierPath];
       [wave moveToPoint:NSMakePoint(30,y)];
       [wave curveToPoint:NSMakePoint(990,y) controlPoint1:NSMakePoint(522,y+260) controlPoint2:NSMakePoint(476,y-240)];
       [wave lineToPoint:NSMakePoint(990,i==2?0:y-96)];
       [wave curveToPoint:NSMakePoint(30,i==2?0:y-96) controlPoint1:NSMakePoint(500,i==2?0:y-326) controlPoint2:NSMakePoint(490,i==2?0:y+140)];
       [wave fill];
    }
    NSString *file=[NSString stringWithFormat:@"%s/icon_%dx%d%@.png",argv[1],size,size,scale==1?@"":@"@2x"];
    [[bitmap representationUsingType:NSBitmapImageFileTypePNG properties:@{}] writeToFile:file atomically:YES];
 }
}}
