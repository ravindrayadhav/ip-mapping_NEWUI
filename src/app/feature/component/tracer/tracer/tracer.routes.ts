import { Routes } from '@angular/router';
import { TracerComponent } from './tracer.component';
export const TRACER_ROUTES: Routes = [
{
             path: '',
             children: [
               {
                 path: '',
                 component: TracerComponent, 
               }
             ]
           },
]