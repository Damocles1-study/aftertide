// Decimal bytes. Stop well before the user's 1 GB limit. WKWebView runs in
// separate processes. This is a sampled guard, not a kernel memory quota.
#import <libproc.h>
#import <sys/resource.h>
#import <dlfcn.h>
#import <stdatomic.h>
static const NSUInteger SaveLimit=2000000;
static _Atomic(uint64_t) peakBytes;
static _Atomic(int) peakHelpers;
static uint64_t physicalCost(pid_t pid){
    struct rusage_info_v4 r={0};
    if(proc_pid_rusage(pid,RUSAGE_INFO_V4,(rusage_info_t *)&r))return 0;
    return r.ri_phys_footprint;
}
static void startGuard(void){
    typedef pid_t (*Owner)(pid_t);
    Owner owner=(Owner)dlsym(RTLD_DEFAULT,"responsibility_get_pid_responsible_for_pid");
    pid_t app=getpid(),group=owner?owner(app):app;
    if(!owner||group<=0){NSLog(@"无法启用内存监测");exit(78);}
    static dispatch_source_t watch;
    watch=dispatch_source_create(DISPATCH_SOURCE_TYPE_TIMER,0,0,dispatch_queue_create("local.aftertide.budget",DISPATCH_QUEUE_SERIAL));
    dispatch_source_set_timer(watch,DISPATCH_TIME_NOW,250*NSEC_PER_MSEC,15*NSEC_PER_MSEC);
    dispatch_source_set_event_handler(watch,^{
        pid_t ids[8192];
        int n=proc_listallpids(ids,sizeof ids),helpers=0;
        uint64_t bytes=physicalCost(app);
        if(!bytes||n<=0||n>=8192)exit(78);
        for(int i=0;i<n;i++){
            char name[128]={0};
            if(!proc_name(ids[i],name,sizeof name)||strncmp(name,"com.apple.WebKit.",17))continue;
            if(owner(ids[i])!=group)continue;
            bytes+=physicalCost(ids[i]);helpers++;
        }
        if(bytes>peakBytes)peakBytes=bytes;
        if(helpers>peakHelpers)peakHelpers=helpers;
        if(bytes>=700000000){
            NSLog(@"余潮达到内存保护线，提前退出 (%llu bytes)",bytes);
            _exit(75);
        }
    });
    dispatch_resume(watch);
}
