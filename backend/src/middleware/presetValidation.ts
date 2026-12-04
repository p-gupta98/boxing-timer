import { Request, Response, NextFunction} from 'express';

export function validatePreset(req: Request, res: Response, next: NextFunction) {

  const { name, fight_duration, rest_duration, total_rounds } = req.body ?? {};

  if (typeof name !== 'string' || name.trim() === '') {
    return res.status(400).json({message: 'Name is required'});
  }

  if (!Number.isInteger(fight_duration) || fight_duration < 1) {
    return res.status(400).json({message: 'Fight duration should be at least 1'});
  }

  if (!Number.isInteger(rest_duration) || rest_duration < 1) {
    return res.status(400).json({message: 'Rest duration should be at least 1'});
  }

  if (!Number.isInteger(total_rounds) || total_rounds < 1) {
    return res.status(400).json({message: 'Total rounds should be at least 1'});
  }

  next();
  
}