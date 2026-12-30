#import <Cocoa/Cocoa.h>
#import <WebKit/WebKit.h>
#import "Budget.h"
@interface TideApp : NSObject <NSApplicationDelegate, WKScriptMessageHandler, WKNavigationDelegate>
@property(strong) NSWindow *window;
@property(strong) WKWebView *view;
@property(strong) NSUserDefaults *store;
@property BOOL testing;
@end
@implementation TideApp
- (void)applicationDidFinishLaunching:(NSNotification *)notification {
    startGuard();
    self.testing = [NSProcessInfo.processInfo.arguments containsObject:@"--verify"];
    self.store = self.testing ? [[NSUserDefaults alloc] initWithSuiteName:([NSProcessInfo.processInfo.arguments containsObject:@"--tour"]?@"local.aftertide.tour":@"local.aftertide.verify")] : NSUserDefaults.standardUserDefaults;
    NSMenu *bar = [NSMenu new], *menu = [NSMenu new];
    [bar addItemWithTitle:@"余潮" action:nil keyEquivalent:@""].submenu = menu;
    [menu addItemWithTitle:@"关于余潮" action:@selector(orderFrontStandardAboutPanel:) keyEquivalent:@""];
    [menu addItem:NSMenuItem.separatorItem];
    [menu addItemWithTitle:@"隐藏余潮" action:@selector(hide:) keyEquivalent:@"h"];
    [menu addItemWithTitle:@"关闭窗口" action:@selector(performClose:) keyEquivalent:@"w"];
    [menu addItemWithTitle:@"退出余潮" action:@selector(terminate:) keyEquivalent:@"q"];
    NSApp.mainMenu = bar;
    NSRect area = NSScreen.mainScreen.visibleFrame;
    NSRect frame = NSMakeRect(0,0,MIN(1380,area.size.width*.92),MIN(840,area.size.height*.89));
    self.window = [[NSWindow alloc] initWithContentRect:frame styleMask:NSWindowStyleMaskTitled|NSWindowStyleMaskClosable|NSWindowStyleMaskMiniaturizable|NSWindowStyleMaskResizable backing:NSBackingStoreBuffered defer:NO];
    self.window.title = @"余潮  ·  鹭书";
    self.window.releasedWhenClosed = NO;
    self.window.contentMinSize = NSMakeSize(900,640);
    self.window.backgroundColor = [NSColor colorWithRed:.97 green:.92 blue:.83 alpha:1];
    self.window.titlebarAppearsTransparent = YES;
    [self.window center];
    [self loadGame];
    if(self.testing && [NSProcessInfo.processInfo.arguments containsObject:@"--tour"]) [self.window orderFrontRegardless];
    if(!self.testing){
        [self.window makeKeyAndOrderFront:nil];
        [NSApp activateIgnoringOtherApps:YES];
    }
}
- (void)loadGame {
    WKWebViewConfiguration *config=[WKWebViewConfiguration new];
    config.websiteDataStore=WKWebsiteDataStore.nonPersistentDataStore;
    WKUserContentController *ctl=config.userContentController;
    [ctl addScriptMessageHandler:self name:@"screen"];
    [ctl addScriptMessageHandler:self name:@"persist"];
    if(self.testing && [NSProcessInfo.processInfo.arguments containsObject:@"--new-test"]) [self.store removeObjectForKey:@"game"];
    NSDictionary *saved=[self.store dictionaryForKey:@"game"] ?: @{};
    if(self.testing && [NSProcessInfo.processInfo.arguments containsObject:@"--existing"])
        saved=[NSUserDefaults.standardUserDefaults persistentDomainForName:@"local.aftertide.game"][@"game"] ?: @{};
    if(self.testing) NSLog(@"Test world on launch: %@", saved[@"aftertide.world.1"] ? @"restored" : @"empty");
    NSData *json=[NSJSONSerialization dataWithJSONObject:saved options:0 error:nil];
    if(!json||json.length>SaveLimit)exit(78);
    NSString *bootstrap=[NSString stringWithFormat:@"window.tideSave=%@;",[[NSString alloc] initWithData:json encoding:NSUTF8StringEncoding]];
    [ctl addUserScript:[[WKUserScript alloc] initWithSource:bootstrap injectionTime:WKUserScriptInjectionTimeAtDocumentStart forMainFrameOnly:YES]];
    self.view=[[WKWebView alloc] initWithFrame:self.window.contentView.bounds configuration:config];
    self.view.navigationDelegate=self;
    self.window.contentView=self.view;
    [self.window makeFirstResponder:self.view];
    NSURL *url=[NSBundle.mainBundle URLForResource:@"game" withExtension:@"html"];
    [self.view loadFileURL:url allowingReadAccessToURL:url.URLByDeletingLastPathComponent];
}
- (void)webViewWebContentProcessDidTerminate:(WKWebView *)webView {[self loadGame];}
- (void)userContentController:(WKUserContentController *)ctl didReceiveScriptMessage:(WKScriptMessage *)m {
    if (!m.frameInfo.mainFrame || !m.frameInfo.request.URL.fileURL) return;
    if ([m.name isEqual:@"screen"]) [self.window toggleFullScreen:nil];
    if ([m.name isEqual:@"persist"] && [m.body isKindOfClass:NSDictionary.class]){
        NSData *payload=[NSJSONSerialization dataWithJSONObject:m.body options:0 error:nil];
        if(!payload||payload.length>SaveLimit){
            [self.view evaluateJavaScript:@"volatile=true;toast('存档已达保护上限，未写入')" completionHandler:nil];
            return;
        }
        [self.store setObject:m.body forKey:@"game"];
    }
}
- (void)tour:(NSUInteger)i {
    NSArray *steps=@[
        @"window.addEventListener('error',e=>window.tourError=e.message+' '+e.lineno);opts.sound=false;act('chart');const box=document.querySelector('.waterways').getBoundingClientRect();if(box.width<320||box.height<150)throw Error('Chart bounds');chartState().net.samples",
        @"const legacy=()=>JSON.stringify([portSave.store,portSave.sea.beacon,portSave.sea.marks,portSave.sea.reach]);const original=legacy(),oldTrip=portSave.sea.expedition&&JSON.stringify(portSave.sea.expedition),oldWeights=portSave.sea.wing&&JSON.stringify(portSave.sea.wing.w);act('sail');if(original!==legacy()||oldTrip&&oldTrip!==JSON.stringify(sail.s)||oldWeights&&oldWeights!==JSON.stringify(sail.m.w))throw Error('Migration mismatch');act('s_chart');portSave.sea.expedition=Wild.create(2);act('sail');act('s_eye');act('s_manifest');$('compare9').click();$('launch9').click();window.initialFlights=sail.m.n",
        @"if(!sail.s.freight||sail.m.eye.frames<10||sail.m.n-initialFlights<10)throw Error('Flight training inactive '+JSON.stringify([!!sail.s.freight,sail.s.t,sail.m.eye.frames,sail.mode,sail.s.ready,window.tourError,document.hidden]));act('s_journal');$('decode10').click();act('s_back');act('s_wing');act('s_radio');if(!$('testHP'))throw Error('Gauges missing');act('s_wing');act('s_mirror');act('s_drift');sail.m.n",
        @"act('s_back');sail.s.n=5;Wild.stage(sail.s);sail.s.ready=true;Delta.use(sail.s.delta,Delta.cells[6]);Delta.use(sail.s.delta,Delta.cells[1]);sail.s.delta.boats.length",
        @"if(sail.s.delta.boats.length!==3)throw Error('Shipping inactive');act('s_map');$('revealCut').click();if(!$('cutReport').textContent.includes('封锁成功'))throw Error('Separator mismatch');act('s_back');act('s_pause');act('s_chart');act('helm');act('h_train');helm.m.episodes",
        @"act('h_stop');act('h_run');helm.test.ports",
        @"act('chart');act('lake');lake.s.ready=true;lake.s.p.hp",
        @"lake.pause();act('leaveLake');act('town');harbour.s.city",
        @"act('chartTown');document.querySelectorAll('.scape').length",
        @"act('leaveTown');act('river');river.s.stage",
        @"leaveRiver();act(g&&g.phase!=='end'?'resume':'start');g.phase",
        @"act('home');act('flightLog');chartState().net.samples",
        @"act('close');document.querySelectorAll('.gate').length"
    ];
    if(i==steps.count){
        NSLog(@"Tour sampled peak=%llu helpers=%d",atomic_load(&peakBytes),atomic_load(&peakHelpers));
        [self.store synchronize];exit(peakHelpers>=2?0:1);
    }
    [self.view evaluateJavaScript:steps[i] completionHandler:^(id result,NSError *error){
        NSLog(@"Tour %lu: %@ peak=%llu helpers=%d",i,error?:result,atomic_load(&peakBytes),atomic_load(&peakHelpers));
        if(error || (i==steps.count-1 && ![result isEqual:@11]))exit(1);
        dispatch_after(dispatch_time(DISPATCH_TIME_NOW,(i==1||i==3?4200:i==4?16000:1100)*NSEC_PER_MSEC),dispatch_get_main_queue(),^{[self tour:i+1];});
    }];
}
- (void)webView:(WKWebView *)wv didFinishNavigation:(WKNavigation *)navigation {
    if(!self.testing)return;
    if([NSProcessInfo.processInfo.arguments containsObject:@"--tour"]){[self tour:0];return;}
    [wv evaluateJavaScript:@"opts.sound=false;act('chart');if(!chartState().done){act('study');act('gate:4');act('launch')}const delivered=chartState().done&&chartState().net.samples===192&&portSave.store[0]===4&&document.querySelectorAll('.gate').length===11;if(!g){act('start');act('rune:1');act('story:0');act('walk:3');act('pass')}else{act('resume')}const classic=[g.phase,g.b.p,g.b.turn,document.querySelectorAll('.actor').length,document.querySelectorAll('.card').length].join(',');act('home');act('river');if(!river.s.t)for(let i=0;i<60;i++)Flow.tick(river.s,{right:true},1/120);river.pause();const moved=river.s.p.x>320;leaveRiver();act('town');Town.tick(harbour.s,{},1/60);harbour.pause();const portOK=harbour.s.people.length===5;act('leaveTown');act('lake');lake.s.ready=true;for(let f=0;f<90;f++)Reach.tick(lake.s,{burst:f===0,attack:f>28},1/60);lake.pause();classic+','+(delivered&&moved&&portOK&&lake.s.cleared.includes(0)&&!!scene.querySelector('#water'))" completionHandler:^(id result,NSError *error){
        NSLog(@"Aftertide check: %@ %@",result,error);
        dispatch_after(dispatch_time(DISPATCH_TIME_NOW,500*NSEC_PER_MSEC),dispatch_get_main_queue(),^{
            BOOL ok = [result isEqual:@"fight,3,2,2,4,true"] && [self.store dictionaryForKey:@"game"][@"aftertide.world.1"]!=nil && [self.store dictionaryForKey:@"game"][@"aftertide.current.1"]!=nil && [self.store dictionaryForKey:@"game"][@"aftertide.harbour.1"]!=nil;
            NSLog(@"saved=%@ peak=%llu helpers=%d",ok?@"YES":@"NO",atomic_load(&peakBytes),atomic_load(&peakHelpers));
            [self.store synchronize];
            exit(ok?0:1);
        });
    }];
}
- (BOOL)applicationShouldTerminateAfterLastWindowClosed:(NSApplication *)app{return YES;}
@end
int main(int argc,const char **argv){
    @autoreleasepool {
        NSApplication *app = NSApplication.sharedApplication;
        TideApp *delegate = [TideApp new];
        [app setActivationPolicy:NSApplicationActivationPolicyRegular];
        app.delegate = delegate;
        [app run];
    }
    return 0;
}
