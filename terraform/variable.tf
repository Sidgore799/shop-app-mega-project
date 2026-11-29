variable "ec2_instance_type" {
  default = "t3.micro"
  type = string
}

variable "ec2_root_storage_size" {
  default = 20
  type = number
}

variable "ec2-ami-id" {
  default = "ami-02fffd5f990bcc920"
}