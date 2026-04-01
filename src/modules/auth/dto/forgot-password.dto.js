import Joi from "joi";
import BaseDto from "../../../common/dto/base.dto.js";

class forgotPasswordDto extends BaseDto {
  static schema = Joi.object({
    email: Joi.string().trim().lowercase().email().required(),
  });
}

export default forgotPasswordDto;
