import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { MaskingService } from './masking.service';

@Component({
  selector: 'app-masking',
  standalone: true,
  templateUrl: './masking.component.html',
  styleUrl: './masking.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MaskingComponent {
  readonly visible = inject(MaskingService).visible;
}
