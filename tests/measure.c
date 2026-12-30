// Launch a test in a private process group, summing macOS physical footprints.
// Trim browser/encoder experiments early, independent of the shipping guard.
#include <stdio.h>
#include <unistd.h>
#include <libproc.h>
#include <sys/resource.h>
#include <sys/wait.h>
#include <signal.h>
int main(int argc,char **argv){
 if(argc<2)return 2;
 pid_t child=fork();
 if(child<0)return 2;
 if(!child){setpgid(0,0);execvp(argv[1],argv+1);_exit(127);}
 setpgid(child,child);
 int status=0,most=0;
 uint64_t peak=0;
 while(waitpid(child,&status,WNOHANG)==0){
  pid_t ids[8192];
  int count=proc_listpids(PROC_PGRP_ONLY,child,ids,sizeof ids)/sizeof(pid_t);
  uint64_t total=0;
  for(int i=0;i<count;i++){
   struct rusage_info_v4 r={0};
   if(!proc_pid_rusage(ids[i],RUSAGE_INFO_V4,(rusage_info_t *)&r))total+=r.ri_phys_footprint;
  }
  if(count>most)most=count;
  if(total>peak)peak=total;
  if(total>=720000000||count<=0||count>=8192){
   fprintf(stderr,"Stopping test at %llu bytes, %d processes\n",total,count);
   kill(-child,SIGTERM);waitpid(child,&status,0);return 75;
  }
  usleep(50000);
 }
 if(!WIFEXITED(status))kill(-child,SIGTERM);
 fprintf(stderr,"Test sampled peak %llu bytes, up to %d processes\n",peak,most);
 return WIFEXITED(status)?WEXITSTATUS(status):1;
}
